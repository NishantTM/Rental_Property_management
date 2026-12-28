from django.shortcuts import render

# Create your views here.
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Application
from .serializers import ApplicationSerializer


class ApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = ApplicationSerializer

    def get_permissions(self):
        if self.action == "create":
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        qs = Application.objects.select_related("property").order_by("-created_at")
        if user.is_staff:
            return qs
        return qs.filter(property__owner=user)

    @action(detail=True, methods=["patch"], url_path="status")
    def update_status(self, request, pk=None):
        application = self.get_object()
        new_status = request.data.get("status")
        if new_status not in ("Pending", "Approved", "Rejected"):
            return Response(
                {"error": "status must be Pending, Approved, or Rejected"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        application.status = new_status
        application.save(update_fields=["status"])

        if new_status == "Approved":
            application.property.status = "Occupied"
            application.property.save(update_fields=["status"])

        return Response(ApplicationSerializer(application).data)