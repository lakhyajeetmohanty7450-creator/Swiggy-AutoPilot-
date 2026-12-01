import app from './app.js';
import { env } from './config/env.js';
import { startNotificationWorker } from './services/notificationService.js';

app.listen(env.port, () => {
  console.log(
    `Swiggy Scheduled Meals API running on http://localhost:${env.port} (mode=${
      env.isDemoMode ? 'DEMO' : 'SUPABASE'
    })`
  );
  if (env.nodeEnv !== 'test') {
    startNotificationWorker(30000);
  }
});
