from django.shortcuts import render
from rest_framework import permissions, viewsets

from .models import Property
from .serializers import PropertySerializer

class IsOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.owner == request.user
    
    
class PropertyViewSet(viewsets.ModelViewSet):
    serializer_class = PropertySerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]
        
        
    def get_queryset(self):
        
        qs = Property.objects.all().order_by("-created_at")
        p = self.request.query_params

        if p.get("location"):
            qs = qs.filter(location__icontains=p["location"])
        if p.get("type"):
            qs = qs.filter(property_type__iexact=p["type"])
        if p.get("beds"):
            qs = qs.filter(beds__gte=int(p["beds"]))
        if p.get("max_price"):
            qs = qs.filter(price__lte=float(p["max_price"]))
        if p.get("hot") == "true":
            qs = qs.filter(hot=True)
        if p.get("search"):
            qs = qs.filter(title__icontains=p["search"])
        return qs
        
    def perform_create(self, serializer):
            serializer.save(owner=self.request.user)

