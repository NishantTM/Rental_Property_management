from rest_framework import serializers
from .models import Application


class ApplicationSerializer(serializers.ModelSerializer):
    property_title = serializers.CharField(source="property.title", read_only=True)

    class Meta:
        model = Application
        fields = [
            "id",
            "property",
            "property_title",
            "applicant_name",
            "applicant_email",
            "move_in_date",
            "monthly_income",
            "status",
            "created_at",
        ]
        read_only_fields = ["id", "property_title", "status", "created_at"]