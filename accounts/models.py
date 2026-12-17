from django.db import models
from django.contrib.auth.models import AbstractUser

# Create your models here.

class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = 'ADMIN', 'Admin'
        OWNER = 'OWNER', 'Property Owner'
        TENANT = "TENANT", 'Tenant'
        
    email = models.EmailField(unique=True)
    
    phone = models.CharField(
        max_length=15, 
        unique=True,
        null=True,
        blank=True
    )
    
    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.TENANT
    )
    
    profile_image = models.ImageField(
        upload_to='profiles/',
        null=True,
        blank=True
    )
    is_verified = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    updated_at = models.DateTimeField(auto_now=True)
    
    
    def __str__(self):
        return f"{self.username} - {self.role}"
    