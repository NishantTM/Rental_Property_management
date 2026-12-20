
from rest_framework import serializers
from .models import User


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    class Meta:
        model = User

        fields = [
            'id',
            'username',
            'email',
            'phone',
            'password',
            'role',
        ]

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            phone=validated_data.get('phone'),
            password=validated_data['password'],
            role=validated_data.get('role', User.Role.TENANT)
        )

        return user
    
    # def validate(self, value):
        
    #     if value == User.Role.ADMIN:
    #         raise serializers.ValidationError("You can not register as an administrator")
        
    #     return value
    
    def validate_role(self, value):
        if value == User.Role.ADMIN:
            raise serializers.ValidationError(
            "You cannot register as an administrator."
        )
        return value
