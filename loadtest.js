import { check, sleep } from 'k6';
import http from 'k6/http';

export const options = {
  stages: [
    {duration: '10s', target: 100}, // Ramp up to 100 users
    {duration: '30s', target: 100}, // Stay at 100 users
    {duration: '10s', target: 0}, // Ramp down
  ],
  thresholds: {
    // Fail the test if 95% of requests takes > 500ms
    http_req_duration: ['p(95)<500'],
    // Fail if more than 1% of requests error out
    http_req_failed: ['rate<0.01']
  }
}

export default function () {
  const res = http.get('http://localhost:3000/resilient');

  check(res, {
  'response code was 200': (res) => res.status === 200
  });

  // each user waits 0.1s before hitting it again (simulating 'active' users)
  sleep(0.1)
}