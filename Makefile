.PHONY: build up test stop clean

## Build all Docker images
build:
	docker compose build

## Start the full application stack (backend + frontend + db)
up:
	docker compose up -d db backend frontend
	@echo ""
	@echo "✅ App is running:"
	@echo "   Frontend → http://localhost:80"
	@echo "   Backend  → http://localhost:8000/api/jobs/"

## Run Playwright E2E tests (builds & starts stack if needed, then runs tests)
test:
	docker compose build
	docker compose up -d db backend frontend
	@echo "Waiting for frontend to be ready..."
	@timeout 60 sh -c 'until docker compose exec -T frontend wget -q --spider http://localhost:80 2>/dev/null; do sleep 2; done' || true
	@sleep 5
	docker compose --profile test run --rm e2e
	$(MAKE) stop

## Stop running containers
stop:
	docker compose --profile test down

## Remove containers, volumes, and networks for a clean slate
clean:
	docker compose --profile test down -v --remove-orphans
	docker image prune -f
