from django.urls import include, path
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('categories', views.CategoryViewSet, basename='category')
router.register('foods', views.FoodItemViewSet, basename='food')
router.register('tables', views.RestaurantTableViewSet, basename='table')
router.register('orders', views.OrderViewSet, basename='order')
router.register('payments', views.PaymentViewSet, basename='payment')

urlpatterns = [
    path('register/', views.register, name='register'),
    path('login/', views.login, name='login'),
    path('logout/', views.logout, name='logout'),
    path('me/', views.me, name='me'),
    path('cart/', views.CartView.as_view(), name='cart'),
    path('cart/items/<int:pk>/', views.CartItemView.as_view(), name='cart-item'),
    path('dashboard/', views.dashboard, name='dashboard'),
    path('', include(router.urls)),
]
