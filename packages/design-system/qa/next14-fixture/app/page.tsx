import * as React from 'react';
import {
  Button,
  IconButton,
  Input,
  Textarea,
  Checkbox,
  Radio,
  Switch,
  Select,
  Combobox,
  Icon,
  AircraftIcon,
  AirportIcon,
  RouteIcon,
  MapIcon,
  RadarIcon,
  FlightAnalyticsIcon,
  SearchIcon,
} from '@airdata/design-system';
import { ClientAction } from './client-action';

// Server Action for form submission test
async function handleServerAction(formData: FormData) {
  'use server';
  console.log(
    'Server action invoked with:',
    formData.get('username'),
    formData.get('feedback'),
    formData.get('airport'),
    formData.get('destination'),
    formData.get('remember'),
    formData.get('channel'),
    formData.get('autoBackup')
  );
}

export default function Page() {
  return (
    <main style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Next.js 14 App Router RSC Compatibility Test</h1>

      {/* Test A: Button in Server Component with static label */}
      <section style={{ marginBottom: '1.5rem' }}>
        <h2>Test A: Server Component Static Button</h2>
        <Button id="test-server-static">Static action</Button>
      </section>

      {/* Test B: Form Submit with Input, Textarea, Select, Checkbox, Radio, Switch */}
      <section style={{ marginBottom: '1.5rem' }}>
        <h2>Test B: Server Component Form Submit with Select & Selection Controls</h2>
        <form action={handleServerAction as any} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px' }}>
          <Input label="Username" name="username" defaultValue="airdata_pilot" required />
          <Select label="Airport" name="airport" defaultValue="HAN" required>
            <option value="">Choose airport...</option>
            <option value="HAN">Noi Bai (HAN)</option>
            <option value="SGN">Tan Son Nhat (SGN)</option>
          </Select>
          <Combobox
            label="Destination Airport"
            name="destination"
            defaultValue="SGN"
            options={[
              { value: 'HAN', label: 'Noi Bai (HAN)' },
              { value: 'SGN', label: 'Tan Son Nhat (SGN)' },
              { value: 'DAD', label: 'Da Nang (DAD)' },
            ]}
            required
          />
          <Textarea label="Feedback" name="feedback" defaultValue="Flight operations smooth" helperText="Enter any observations" />
          <Checkbox label="Remember this device" name="remember" value="yes" defaultChecked />
          <fieldset style={{ border: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <legend style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}>Notification channel</legend>
            <Radio name="channel" value="email" label="Email" defaultChecked />
            <Radio name="channel" value="sms" label="SMS" />
          </fieldset>
          <Switch label="Enable automatic backups" name="autoBackup" value="enabled" defaultChecked />
          <Button type="submit" id="test-server-submit">Submit</Button>
        </form>
      </section>

      {/* Test B2: Button in Server Component with loading=true */}
      <section style={{ marginBottom: '1.5rem' }}>
        <h2>Test B2: Server Component Loading Button</h2>
        <Button loading={true} id="test-server-loading">Server Loading</Button>
      </section>

      {/* Test C & D: Client Component with onClick and loading=true */}
      <section style={{ marginBottom: '1.5rem' }}>
        <ClientAction />
      </section>

      {/* Test E: Iconography in Server Component */}
      <section style={{ marginBottom: '1.5rem' }}>
        <h2>Test E: Server Component Iconography (Universal RSC)</h2>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <AircraftIcon size="lg" accent />
          <AirportIcon size="lg" accent />
          <RouteIcon size="lg" accent />
          <MapIcon size="lg" accent />
          <RadarIcon size="lg" accent />
          <FlightAnalyticsIcon size="lg" accent />
          <SearchIcon size="md" />
          <Icon icon={AircraftIcon} size="sm" />
        </div>
      </section>
    </main>
  );
}
