export type ResourceStatusState = 'checking' | 'online' | 'offline' | 'unknown';

export interface ResourceStatusEntry {
  state: ResourceStatusState;
  message: string;
}

export interface StatusWarning {
  message: string;
  priority: number;
}

export function statusInfrastructureFailure(reason: unknown, origin: string): { status: ResourceStatusEntry; warning: StatusWarning } {
  const detail = reason instanceof Error ? reason.message : String(reason || 'Unbekannter Fehler');
  if (detail.includes('ORIGIN_INVALID')) {
    return {
      status: { state: 'unknown', message: 'Status unbekannt: APP_ORIGIN stimmt nicht mit der Browseradresse überein.' },
      warning: { priority: 3, message: `Statusprüfungen blockiert: APP_ORIGIN muss exakt „${origin}“ entsprechen. Die Ziele werden nicht als offline bewertet.` },
    };
  }
  if (detail.includes('CSRF_INVALID') || detail.includes('AUTH_REQUIRED') || detail.includes('SESSION_EXPIRED')) {
    return {
      status: { state: 'unknown', message: 'Status unbekannt: Sitzung oder CSRF-Schutz blockiert die Prüfung.' },
      warning: { priority: 2, message: 'Statusprüfungen blockiert: Die Sitzung ist nicht mehr gültig oder der CSRF-Schutz wurde ausgelöst. Bitte neu anmelden.' },
    };
  }
  if (/NetworkError|Failed to fetch|Load failed/i.test(detail)) {
    return {
      status: { state: 'unknown', message: 'Status unbekannt: Backend nicht erreichbar.' },
      warning: { priority: 2, message: 'Statusprüfungen nicht möglich: Das Backend ist im Browser derzeit nicht erreichbar. Reverse Proxy, Browsercache und Netzwerk prüfen.' },
    };
  }
  return {
    status: { state: 'unknown', message: `Status unbekannt: ${detail}` },
    warning: { priority: 1, message: `Statusprüfung fehlgeschlagen: ${detail}. Die Ziele werden nicht als offline bewertet.` },
  };
}
