import { History as HistoryIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';

const History = () => {
  const history: any[] = [];

  return (
    <div className="max-w-4xl mx-auto py-8 sm:py-12 lg:py-20 space-y-8 lg:space-y-12">
      <div className="space-y-3 lg:space-y-4">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">История</h1>
        <p className="text-slate-500 font-semibold text-sm sm:text-base">Ваша последняя активность чтения</p>
      </div>

      {history.length === 0 ? (
        <div className="card-premium py-16 sm:py-24 flex flex-col items-center justify-center gap-6 text-center px-6">
          <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center text-primary">
            <HistoryIcon size={36} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-black">История пуста</h3>
            <p className="text-slate-500 font-semibold max-w-sm">
              Начните читать, и здесь появится список посещённых сур и аятов
            </p>
          </div>
          <Link to="/reader/1">
            <Button>Начать чтение</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {history.map((h, i) => (
            <div key={i} className="card-premium p-6">{h}</div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
