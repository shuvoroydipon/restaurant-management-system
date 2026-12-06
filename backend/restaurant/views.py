from decimal import Decimal
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db.models import Sum
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    Cart, CartItem, Category, FoodItem, Order, OrderItem, Payment, RestaurantTable,
)
from .serializers import (
    CartSerializer, CategorySerializer, FoodItemSerializer, OrderSerializer,
    PaymentSerializer, RegisterSerializer, RestaurantTableSerializer, UserSerializer,
)


# ---------- Authentication ----------

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """Register a new customer and return an auth token."""
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response({'token': token.key, 'user': UserSerializer(user).data},
                        status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    """Log in with username + password, return an auth token."""
    username = request.data.get('username')
    password = request.data.get('password')
    user = authenticate(username=username, password=password)
    if not user:
        return Response({'error': 'Invalid username or password.'},
                        status=status.HTTP_400_BAD_REQUEST)
    token, _ = Token.objects.get_or_create(user=user)
    return Response({'token': token.key, 'user': UserSerializer(user).data})


@api_view(['POST'])
def logout(request):
    """Delete the current token (log out)."""
    request.auth.delete()
    return Response({'message': 'Logged out successfully.'})


@api_view(['GET'])
def me(request):
    return Response(UserSerializer(request.user).data)


# ---------- Categories & Foods ----------

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by('name')
    serializer_class = CategorySerializer

    def get_permissions(self):
        # Anyone can view categories; only admins can create/update/delete
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAdminUser()]


class FoodItemViewSet(viewsets.ModelViewSet):
    serializer_class = FoodItemSerializer

    def get_queryset(self):
        qs = FoodItem.objects.select_related('category').all().order_by('name')
        # Customers only see available food items
        if not (self.request.user.is_authenticated and self.request.user.is_staff):
            qs = qs.filter(is_available=True)
        category = self.request.query_params.get('category')
        if category:
            qs = qs.filter(category_id=category)
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(name__icontains=search)
        return qs

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAdminUser()]


# ---------- Tables ----------

class RestaurantTableViewSet(viewsets.ModelViewSet):
    queryset = RestaurantTable.objects.all().order_by('number')
    serializer_class = RestaurantTableSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAdminUser()]


# ---------- Cart (backend cart, one per customer) ----------

class CartView(APIView):
    permission_classes = [IsAuthenticated]

    def get_cart(self, user):
        cart, _ = Cart.objects.get_or_create(user=user)
        return cart

    def get(self, request):
        return Response(CartSerializer(self.get_cart(request.user)).data)

    def post(self, request):
        """Add a food item to the cart (or increase its quantity)."""
        food_id = request.data.get('food')
        quantity = int(request.data.get('quantity', 1))
        if quantity < 1:
            return Response({'error': 'Quantity must be greater than zero.'},
                            status=status.HTTP_400_BAD_REQUEST)
        try:
            food = FoodItem.objects.get(id=food_id)
        except FoodItem.DoesNotExist:
            return Response({'error': 'Food item not found.'},
                            status=status.HTTP_404_NOT_FOUND)
        if not food.is_available:
            return Response({'error': 'This food item is not available right now.'},
                            status=status.HTTP_400_BAD_REQUEST)
        cart = self.get_cart(request.user)
        item, created = CartItem.objects.get_or_create(
            cart=cart, food=food, defaults={'quantity': quantity})
        if not created:
            item.quantity += quantity
            item.save()
        return Response(CartSerializer(cart).data, status=status.HTTP_201_CREATED)

    def delete(self, request):
        """Clear the whole cart."""
        self.get_cart(request.user).items.all().delete()
        return Response({'message': 'Cart cleared.'})


class CartItemView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        """Change an item's quantity (0 removes it)."""
        try:
            item = CartItem.objects.get(id=pk, cart__user=request.user)
        except CartItem.DoesNotExist:
            return Response({'error': 'Cart item not found.'},
                            status=status.HTTP_404_NOT_FOUND)
        quantity = int(request.data.get('quantity', item.quantity))
        if quantity < 1:
            item.delete()
            return Response({'message': 'Item removed.'})
        item.quantity = quantity
        item.save()
        return Response(CartSerializer(item.cart).data)

    def delete(self, request, pk):
        try:
            item = CartItem.objects.get(id=pk, cart__user=request.user)
        except CartItem.DoesNotExist:
            return Response({'error': 'Cart item not found.'},
                            status=status.HTTP_404_NOT_FOUND)
        item.delete()
        return Response({'message': 'Item removed.'})


# ---------- Orders ----------

class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Admins see all orders; customers see only their own
        if self.request.user.is_staff:
            return Order.objects.prefetch_related('items').all().order_by('-created_at')
        return Order.objects.prefetch_related('items').filter(
            customer=self.request.user).order_by('-created_at')

    def create(self, request):
        """Place an order from the cart. Total is calculated on the backend."""
        cart, _ = Cart.objects.get_or_create(user=request.user)
        items = list(cart.items.select_related('food'))
        if not items:
            return Response({'error': 'Your cart is empty.'},
                            status=status.HTTP_400_BAD_REQUEST)

        unavailable = [i.food.name for i in items if not i.food.is_available]
        if unavailable:
            return Response({'error': f'These items are no longer available: {", ".join(unavailable)}'},
                            status=status.HTTP_400_BAD_REQUEST)

        # Backend-calculated total — never trust a price sent by the frontend
        total = sum((i.food.price * i.quantity for i in items), Decimal('0'))
        payment_method = request.data.get('payment_method', 'cash')
        if payment_method not in dict(Order.PAYMENT_METHODS):
            payment_method = 'cash'
        table_id = request.data.get('table')
        table = None
        if table_id:
            table = RestaurantTable.objects.filter(id=table_id).first()

        order = Order.objects.create(
            customer=request.user, table=table,
            total_amount=total, payment_method=payment_method)
        for item in items:
            OrderItem.objects.create(
                order=order, food=item.food,
                quantity=item.quantity, unit_price=item.food.price)
        Payment.objects.create(order=order, method=payment_method, amount=total)
        cart.items.all().delete()  # empty the cart after ordering
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        return Response({'error': 'Orders cannot be fully replaced. Use PATCH to change status.'},
                        status=status.HTTP_405_METHOD_NOT_ALLOWED)

    def partial_update(self, request, *args, **kwargs):
        """Admin-only: update order status / payment status."""
        if not request.user.is_staff:
            return Response({'error': 'Only administrators can change an order status.'},
                            status=status.HTTP_403_FORBIDDEN)
        order = self.get_object()
        new_status = request.data.get('status')
        if new_status and new_status in dict(Order.STATUS_CHOICES):
            order.status = new_status
        pay_status = request.data.get('payment_status')
        if pay_status and pay_status in dict(Order.PAYMENT_STATUS):
            order.payment_status = pay_status
            if pay_status == 'paid':
                payment = getattr(order, 'payment', None)
                if payment:
                    payment.status = 'paid'
                    payment.paid_at = timezone.now()
                    payment.save()
        order.save()
        return Response(OrderSerializer(order).data)


class PaymentViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = PaymentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_staff:
            return Payment.objects.all().order_by('-id')
        return Payment.objects.filter(order__customer=self.request.user).order_by('-id')


# ---------- Dashboard ----------

@api_view(['GET'])
@permission_classes([IsAdminUser])
def dashboard(request):
    """Admin dashboard statistics."""
    today = timezone.now().date()
    today_orders = Order.objects.filter(created_at__date=today)
    completed = Order.objects.filter(status='completed')
    total_sales = completed.aggregate(total=Sum('total_amount'))['total'] or 0
    recent = Order.objects.order_by('-created_at')[:5]
    return Response({
        'total_food_items': FoodItem.objects.count(),
        'total_categories': Category.objects.count(),
        'total_customers': User.objects.filter(is_staff=False).count(),
        'total_orders': Order.objects.count(),
        'today_orders': today_orders.count(),
        'total_sales': float(total_sales),
        'recent_orders': OrderSerializer(recent, many=True).data,
    })
