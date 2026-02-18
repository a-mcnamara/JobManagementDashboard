from rest_framework import serializers
from .models import Job, JobStatus


class JobStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobStatus
        fields = ["id", "status_type", "timestamp"]


class JobSerializer(serializers.ModelSerializer):
    current_status = serializers.SerializerMethodField()
    status_history = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = ["id", "name", "created_at", "updated_at", "current_status", "status_history"]

    def get_current_status(self, obj):
        latest = obj.statuses.order_by("-timestamp").first()
        return latest.status_type if latest else None

    def get_status_history(self, obj):
        statuses = obj.statuses.order_by("-timestamp")
        return JobStatusSerializer(statuses, many=True).data


class JobCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Job
        fields = ["name"]


class JobUpdateSerializer(serializers.Serializer):
    status_type = serializers.ChoiceField(choices=JobStatus.StatusType.choices)
