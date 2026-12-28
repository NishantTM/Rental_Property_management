from django.db import models

# Create your models here.
from django.conf import settings

class Property(models.Model):
    PROPERTY_TYPES = [
        ("Apartment", "Apartment"),
        ("Penthouse", "Penthouse"),
        ("Villa", "Villa"),
        ("Townhouse", "Townhouse"),
    ]
    STATUS_CHOICES = [
        ("Available", "Available"),
        ("Occupied", "Occupied"),
        ("Maintenance", "Maintenance"),
    ]
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="properties",
    )
    
    title = models.CharField(max_length=200)
    location = models.CharField(max_length=120)
    property_type = models.CharField(max_length=30, choices=PROPERTY_TYPES, default="Apartment")
    price = models.DecimalField(max_digits=10, decimal_places=2)
    beds = models.PositiveIntegerField(default=1)
    baths = models.PositiveIntegerField(default=1)
    area = models.PositiveIntegerField(default=800)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Available")
    hot = models.BooleanField(default=False)
    image = models.ImageField(upload_to="properties/", blank=True, null=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title