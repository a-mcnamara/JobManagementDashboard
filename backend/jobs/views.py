from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import Job, JobStatus
from .serializers import JobSerializer, JobCreateSerializer, JobUpdateSerializer


class JobListCreateView(APIView):
    def get(self, request):
        # Pagination for performance with large datasets
        page = int(request.query_params.get("page", 1))
        page_size = int(request.query_params.get("page_size", 20))
        status_filter = request.query_params.get("status", None)
        sort_by = request.query_params.get("sort", "-created_at")

        allowed_sorts = ["name", "-name", "created_at", "-created_at"]
        if sort_by not in allowed_sorts:
            sort_by = "-created_at"

        jobs = Job.objects.prefetch_related("statuses").order_by(sort_by)

        if status_filter:
            # Filter by current (latest) status using a subquery approach
            from django.db.models import OuterRef, Subquery
            latest_status = JobStatus.objects.filter(
                job=OuterRef("pk")
            ).order_by("-timestamp").values("status_type")[:1]
            jobs = jobs.annotate(latest_status=Subquery(latest_status))
            jobs = jobs.filter(latest_status=status_filter.upper())

        total = jobs.count()
        start = (page - 1) * page_size
        end = start + page_size
        jobs_page = jobs[start:end]

        serializer = JobSerializer(jobs_page, many=True)
        return Response({
            "results": serializer.data,
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": (total + page_size - 1) // page_size if total > 0 else 1,
        })

    def post(self, request):
        serializer = JobCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        job = serializer.save()
        JobStatus.objects.create(job=job, status_type=JobStatus.StatusType.PENDING)

        return Response(JobSerializer(job).data, status=status.HTTP_201_CREATED)


class JobDetailView(APIView):
    def patch(self, request, pk):
        job = get_object_or_404(Job, pk=pk)
        serializer = JobUpdateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        JobStatus.objects.create(
            job=job,
            status_type=serializer.validated_data["status_type"]
        )
        job.save()  # updates updated_at

        return Response(JobSerializer(job).data)

    def delete(self, request, pk):
        job = get_object_or_404(Job, pk=pk)
        job.delete()  # CASCADE deletes JobStatus entries
        return Response(status=status.HTTP_204_NO_CONTENT)
