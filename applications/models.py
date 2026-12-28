from django.db import models

# Create your models here.
from django.db import models
from properties.models import Property


class Application(models.Model):
    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Approved", "Approved"),
        ("Rejected", "Rejected"),
    ]

    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name="applications",
    )
    applicant_name = models.CharField(max_length=150)
    applicant_email = models.EmailField()
    move_in_date = models.DateField()
    monthly_income = models.CharField(max_length=50)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Pending")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.applicant_name} - {self.property.title}"