import { useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';
import Button from '../components/common/Button.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <EmptyState
      icon={Compass}
      title="Page not found"
      action={
        <Button variant="primary" onClick={() => navigate('/')} className="mt-2">
          Go to Overview
        </Button>
      }
    >
      That page does not exist.
    </EmptyState>
  );
}
