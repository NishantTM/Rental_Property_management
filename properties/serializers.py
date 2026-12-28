from rest_framework import serializers
from .models import Property

class PropertySerializer(serializers.ModelSerializer):
    class Meta:
        model = Property
        fields = [
            "id",
            "title",
            "location",
            "property_type",
            "price",
            "beds",
            "baths",
            "area",
            "status",
            "hot",
            "images",
            "description",
            "owner",
            "created_at",
        ]
    read_only_fields = ["id", "owner", "created_at"]