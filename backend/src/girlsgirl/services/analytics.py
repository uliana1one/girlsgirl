from __future__ import annotations

from dataclasses import dataclass

from girlsgirl.domain.analytics_events import FUNNELS, LANDING_VIEW
from girlsgirl.infra.protocols import SupabaseGatewayProtocol


@dataclass(frozen=True)
class FunnelRow:
    name: str
    start_event: str
    complete_event: str
    start_unique: int
    complete_unique: int

    @property
    def conversion_pct(self) -> float:
        if self.start_unique <= 0:
            return 0.0
        return round(100 * self.complete_unique / self.start_unique, 1)


@dataclass(frozen=True)
class AnalyticsSnapshot:
    landing_unique: int
    landing_total: int
    funnels: list[FunnelRow]


class AnalyticsService:
    def __init__(self, *, gateway: SupabaseGatewayProtocol):
        self._gateway = gateway

    def snapshot(self) -> AnalyticsSnapshot:
        summary = self._gateway.fetch_analytics_summary()

        landing = summary.get(LANDING_VIEW, {"unique_people": 0, "total_events": 0})

        funnels: list[FunnelRow] = []
        for name, start_evt, complete_evt in FUNNELS:
            s = summary.get(start_evt, {"unique_people": 0})
            c = summary.get(complete_evt, {"unique_people": 0})
            funnels.append(
                FunnelRow(
                    name=name,
                    start_event=start_evt,
                    complete_event=complete_evt,
                    start_unique=int(s.get("unique_people", 0)),
                    complete_unique=int(c.get("unique_people", 0)),
                )
            )

        return AnalyticsSnapshot(
            landing_unique=int(landing.get("unique_people", 0)),
            landing_total=int(landing.get("total_events", 0)),
            funnels=funnels,
        )


__all__ = ["AnalyticsService", "AnalyticsSnapshot", "FunnelRow"]
