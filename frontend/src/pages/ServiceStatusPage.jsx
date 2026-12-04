import { useState } from 'react';
import { Activity, Network, Server, Database, RefreshCw, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Modal,
  PageHeader,
  StatusBadge,
} from '../components/common';
import { servicesApi } from '../api/services';
import { useRequest } from '../hooks/useRequest';
import { ArchitectureExplorer } from '../components/three/ArchitectureExplorer';
const services = [
  {
    name: 'API Gateway',
    port: 8080,
    icon: Network,
    description: 'Single entry point for business requests.',
    state: 'Not checked',
  },
  {
    name: 'Attendance',
    port: 8081,
    icon: Activity,
    description: 'Check-ins, check-outs, and monthly summaries.',
    state: 'Not checked',
  },
  {
    name: 'Payroll',
    port: 8082,
    icon: Database,
    description: 'Attendance-based salary calculation and payment status.',
    state: 'Not checked',
  },
  {
    name: 'Service discovery',
    port: 8761,
    icon: Server,
    description: 'Eureka registry for service discovery.',
    state: 'Not checked',
  },
  {
    name: 'Configuration',
    port: 8888,
    icon: Server,
    description: 'Central configuration using the native profile.',
    state: 'Not checked',
  },
  {
    name: 'Zipkin',
    port: 9411,
    icon: Activity,
    description: 'Distributed tracing collector configured for service spans.',
    state: 'Not monitored',
  },
];
export default function ServiceStatusPage() {
  const [details, setDetails] = useState(false);
  const { data, error, loading, run, updatedAt } = useRequest(servicesApi.gatewayHealth);
  const check = async () => {
    const result = await run();
    if (result?.status === 'UP') toast.success('Gateway health reports UP.');
  };
  return (
    <>
      <PageHeader
        eyebrow="INFRASTRUCTURE"
        title="Service status"
        description="Understand your workspace connections and integration readiness."
        action={
          <Button onClick={check} busy={loading}>
            <RefreshCw size={16} />
            Check gateway
          </Button>
        }
      />
      <div className="notice">
        <Info size={19} />
        <p>
          Ports below are verified from configuration. Service availability is unknown until
          checked. A healthy gateway does not establish downstream service health.
        </p>
      </div>
      {error && (
        <ErrorState
          title="Gateway health could not be confirmed"
          message={error.message}
          onRetry={check}
          busy={loading}
        />
      )}
      <ArchitectureExplorer gatewayHealth={error ? 'Unknown' : data?.status} />
      <div className="service-grid">
        {services.map(({ name, port, icon: Icon, description, state }, index) => (
          <Card className="service-card" key={name}>
            <div className="service-card-top">
              <span className="soft-icon">
                <Icon size={22} />
              </span>
              <StatusBadge
                status={index === 0 ? (error ? 'Unknown' : data?.status || state) : state}
              />
            </div>
            <h2>{name}</h2>
            <p>{description}</p>
            <div className="service-meta">
              <span>
                Configured port <strong>{port}</strong>
              </span>
              {index === 0 && updatedAt && (
                <span>Last response {updatedAt.toLocaleTimeString()}</span>
              )}
            </div>
          </Card>
        ))}
      </div>
      <Card className="integration-card">
        <div>
          <h2>Integration configuration</h2>
          <p>
            Employee routing and payroll contracts are configured. Live availability must still be
            checked.
          </p>
        </div>
        <Button variant="secondary" onClick={() => setDetails(true)}>
          Review integration details
        </Button>
      </Card>
      <Modal open={details} onClose={() => setDetails(false)} title="Integration details">
        <div className="integration-details">
          <Badge tone="warning">Source verified</Badge>
          <h3>Employee route approved</h3>
          <p>
            The approved route forwards /v1/user/** to hrmsattendanceservice. Restart Config Server
            and Gateway to apply it. The separate /v1/login route remains absent.
          </p>
          <h3>Payroll source</h3>
          <p>
            Payroll source is available in backend/hrmspayroll. Generation, pending
            updates/deletion, and paid status operations use its verified contracts.
          </p>
          <h3>Authentication</h3>
          <p>
            Credential verification does not create a session or token. It cannot protect this
            workspace. An authentication design is needed before deployment with employee data.
          </p>
          <p className="muted">
            Proposed changes and source references are recorded in
            frontend/docs/BACKEND_ANALYSIS.md. Only the approved employee route was added.
          </p>
        </div>
      </Modal>
    </>
  );
}
