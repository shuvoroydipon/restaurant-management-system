"""Seed demo data: admin user, categories, food items, tables.

Run: python manage.py seed_data
Admin login: username 'admin', password 'admin123'
Demo customer: username 'dipon', password 'dipon123'
"""
from decimal import Decimal

from django.contrib.auth.models import User
from django.core.management.base import BaseCommand

from restaurant.models import Category, FoodItem, RestaurantTable

FOOD_IMAGE = 'https://images.unsplash.com/photo-{}?w=600&q=80&auto=format&fit=crop'

MENU = [
    ('Pizza', [
        ('Chicken Pizza', 'Spicy chicken, mozzarella, capsicum and onion on a crispy base.', '315', '1565299624946-b28f40a0ae38'),
        ('BBQ Pizza', 'Smoky BBQ chicken with cheese and onion rings.', '349', '1513104890138-7c749659a591'),
        ('Vegetable Pizza', 'Fresh vegetables, sweet corn and mozzarella cheese.', '279', '1574071318508-1cdbab80d002'),
    ]),
    ('Burger', [
        ('Chicken Burger', 'Crispy fried chicken, lettuce and mayo in a soft bun.', '199', '1568901346375-23c9450c58cd'),
        ('Beef Burger', 'Juicy beef patty with cheese, tomato and special sauce.', '249', '1553979459-d2229ba7433b'),
        ('Zinger Burger', 'Spicy zinger fillet with cheese and tangy sauce.', '229', '1571091718767-18b5b1457add'),
    ]),
    ('Fast Food', [
        ('French Fries', 'Golden crispy fries with ketchup and cheese sauce.', '99', '1573080496219-bb080dd4f877'),
        ('Chicken Nuggets (8 pcs)', 'Crispy chicken nuggets served with dip.', '179', '1562967914-608f82629710'),
        ('Fried Chicken (2 pcs)', 'Hot and crispy fried chicken pieces.', '189', '1569058242253-92a9c755a0ec'),
    ]),
    ('Rice and Meals', [
        ('Chicken Biryani', 'Fragrant basmati rice with spicy chicken and raita.', '259', '1563379091339-03b21ab4a4f8'),
        ('Beef Tehari', 'Traditional beef tehari with salad and borhani.', '239', '1589302168068-964664d93dc0'),
        ('Fried Rice with Chicken', 'Egg fried rice with chicken and vegetables.', '219', '1603133872878-684f208fb84b'),
    ]),
    ('Drinks', [
        ('Cold Coffee', 'Chilled coffee with milk and ice cream.', '129', '1461023058943-07fcbe16d735'),
        ('Mango Lassi', 'Fresh mango blended with sweet yogurt.', '109', '1626200415519-9a1b0b5e5b5b'),
        ('Soft Drink (Can)', 'Chilled soft drink of your choice.', '49', '1581636625402-29b2a704ef13'),
    ]),
    ('Desserts', [
        ('Chocolate Cake', 'Rich chocolate layer cake with ganache.', '149', '1578985545062-69928b1d9587'),
        ('Ice Cream Sundae', 'Vanilla ice cream with chocolate sauce and nuts.', '139', '1563805042-7684c019e1cb'),
        ('Gulab Jamun (4 pcs)', 'Soft sweet gulab jamun served warm.', '99', '1666190092159-3171cf0fbb12'),
    ]),
]


class Command(BaseCommand):
    help = 'Seed demo categories, food items, tables and users.'

    def handle(self, *args, **options):
        admin, created = User.objects.get_or_create(
            username='admin',
            defaults={'email': 'admin@restaurant.com', 'is_staff': True, 'is_superuser': True})
        if created:
            admin.set_password('admin123')
            admin.save()
            self.stdout.write('Created admin (admin / admin123)')

        customer, created = User.objects.get_or_create(
            username='dipon', defaults={'email': 'dipon@example.com'})
        if created:
            customer.set_password('dipon123')
            customer.save()
            self.stdout.write('Created demo customer (dipon / dipon123)')

        for cat_name, foods in MENU:
            category, _ = Category.objects.get_or_create(name=cat_name)
            for name, desc, price, photo in foods:
                FoodItem.objects.get_or_create(
                    name=name,
                    defaults={
                        'description': desc,
                        'category': category,
                        'price': Decimal(price),
                        'image_url': FOOD_IMAGE.format(photo),
                        'is_available': True,
                    })

        for number, capacity in [(1, 2), (2, 4), (3, 4), (4, 6), (5, 6), (6, 8)]:
            RestaurantTable.objects.get_or_create(
                number=number, defaults={'capacity': capacity})

        self.stdout.write(self.style.SUCCESS(
            f'Seeded {Category.objects.count()} categories, '
            f'{FoodItem.objects.count()} food items, '
            f'{RestaurantTable.objects.count()} tables.'))
