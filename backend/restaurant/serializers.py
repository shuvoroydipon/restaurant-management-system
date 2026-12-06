from django.contrib.auth.models import User
from rest_framework import serializers
from .models import (
    Cart, CartItem, Category, FoodItem, Order, OrderItem, Payment, RestaurantTable,
)


class UserSerializer(serializers.ModelSerializer):
    is_admin = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'is_admin', 'is_staff']

    def get_is_admin(self, obj):
        return obj.is_staff


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password']

    def create(self, validated_data):
        # Password is hashed by create_user — never stored in plain text
        return User.objects.create_user(**validated_data)


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'created_at']


class FoodItemSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    image_src = serializers.ReadOnlyField()

    class Meta:
        model = FoodItem
        fields = ['id', 'name', 'description', 'image', 'image_url', 'image_src',
                  'category', 'category_name', 'price', 'is_available', 'created_at']


class RestaurantTableSerializer(serializers.ModelSerializer):
    class Meta:
        model = RestaurantTable
        fields = ['id', 'number', 'capacity', 'status']


class CartItemSerializer(serializers.ModelSerializer):
    food_name = serializers.CharField(source='food.name', read_only=True)
    food_image = serializers.CharField(source='food.image_src', read_only=True)
    unit_price = serializers.DecimalField(source='food.price', max_digits=10, decimal_places=2, read_only=True)
    subtotal = serializers.ReadOnlyField()

    class Meta:
        model = CartItem
        fields = ['id', 'food', 'food_name', 'food_image', 'unit_price', 'quantity', 'subtotal']


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total = serializers.ReadOnlyField()

    class Meta:
        model = Cart
        fields = ['id', 'items', 'total']


class OrderItemSerializer(serializers.ModelSerializer):
    food_name = serializers.CharField(source='food.name', read_only=True)
    subtotal = serializers.ReadOnlyField()

    class Meta:
        model = OrderItem
        fields = ['id', 'food', 'food_name', 'quantity', 'unit_price', 'subtotal']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    customer_name = serializers.CharField(source='customer.username', read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'order_number', 'customer', 'customer_name', 'table',
                  'total_amount', 'status', 'payment_method', 'payment_status',
                  'items', 'created_at', 'updated_at']
        read_only_fields = ['total_amount', 'status', 'payment_status', 'order_number']


class PaymentSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='order.order_number', read_only=True)

    class Meta:
        model = Payment
        fields = ['id', 'order', 'order_number', 'method', 'amount', 'status', 'paid_at']
