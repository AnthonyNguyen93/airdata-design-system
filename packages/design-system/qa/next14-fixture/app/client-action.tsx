'use client';

import * as React from 'react';
import { Button, IconButton, Input, Textarea, Checkbox, Radio, Switch, Combobox } from '@airdata/design-system';

export function ClientAction() {
  const [clicked, setClicked] = React.useState(false);
  const [loadingState, setLoadingState] = React.useState(true);
  const [inputValue, setInputValue] = React.useState('Dynamic client value');
  const [textareaValue, setTextareaValue] = React.useState('Dynamic client notes');
  const [checkboxChecked, setCheckboxChecked] = React.useState(false);
  const [isIndeterminate, setIsIndeterminate] = React.useState(true);
  const [radioValue, setRadioValue] = React.useState('standard');
  const [switchActive, setSwitchActive] = React.useState(true);
  const [comboboxValue, setComboboxValue] = React.useState<string | undefined>('HAN');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px' }}>
      <h2>Client Component Actions</h2>

      {/* Test C: Button with onClick inside Client Component */}
      <div>
        <Button
          id="test-client-btn"
          onClick={() => setClicked(true)}
        >
          {clicked ? 'Clicked!' : 'Click Me (Client Component)'}
        </Button>
      </div>

      {/* Test D: Button with loading=true in Client Component */}
      <div>
        <Button
          id="test-loading-btn"
          loading={loadingState}
          onClick={() => console.log('should be guarded')}
        >
          Loading Button
        </Button>
      </div>

      {/* Test E: IconButton inside Client Component */}
      <div>
        <IconButton
          id="test-client-icon-btn"
          aria-label="Settings"
          icon={<span>⚙</span>}
          onClick={() => console.log('icon button clicked')}
        />
      </div>

      {/* Test F: Controlled Input in Client Component */}
      <div>
        <Input
          id="test-client-input"
          label="Controlled Client Input"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          helperText={`Current length: ${inputValue.length}`}
        />
      </div>

      {/* Test G: Invalid Input with errorMessage in Client Component */}
      <div>
        <Input
          id="test-client-invalid-input"
          label="Email Address"
          type="email"
          defaultValue="invalid-email"
          invalid
          errorMessage="Please provide a valid corporate email address."
        />
      </div>

      {/* Test H: Controlled Textarea in Client Component */}
      <div>
        <Textarea
          id="test-client-textarea"
          label="Controlled Client Textarea"
          value={textareaValue}
          onChange={(e) => setTextareaValue(e.target.value)}
          helperText="Resize vertically to test layout stability"
        />
      </div>

      {/* Test I: Search Input with aria-label */}
      <div>
        <Input
          id="test-client-search"
          aria-label="Search airspaces"
          type="search"
          placeholder="Quick search airspaces..."
        />
      </div>

      {/* Test J: Interactive Checkbox with Indeterminate toggle */}
      <div>
        <Checkbox
          id="test-client-checkbox"
          label="Select all sub-tasks"
          checked={checkboxChecked}
          indeterminate={isIndeterminate}
          onChange={(e) => {
            setIsIndeterminate(false);
            setCheckboxChecked(e.target.checked);
          }}
          helperText={`Checked: ${checkboxChecked}, Indeterminate: ${isIndeterminate}`}
        />
      </div>

      {/* Test K: Interactive Radio group */}
      <fieldset style={{ border: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        <legend style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}>Service Tier</legend>
        <Radio
          name="tier"
          value="standard"
          label="Standard Tier"
          checked={radioValue === 'standard'}
          onChange={(e) => setRadioValue(e.target.value)}
        />
        <Radio
          name="tier"
          value="priority"
          label="Priority Tier"
          checked={radioValue === 'priority'}
          onChange={(e) => setRadioValue(e.target.value)}
        />
      </fieldset>

      {/* Test L: Interactive Switch */}
      <div>
        <Switch
          id="test-client-switch"
          label="Real-time telemetry sync"
          checked={switchActive}
          onChange={(e) => setSwitchActive(e.target.checked)}
          helperText={`Status: ${switchActive ? 'Active' : 'Disabled'}`}
        />
      </div>

      {/* Test M: Interactive Controlled Combobox */}
      <div>
        <Combobox
          id="test-client-combobox"
          label="Controlled Client Combobox"
          value={comboboxValue}
          onValueChange={(val) => setComboboxValue(val)}
          options={[
            { value: 'HAN', label: 'Hanoi (HAN)' },
            { value: 'SGN', label: 'Ho Chi Minh (SGN)' },
            { value: 'DAD', label: 'Da Nang (DAD)' },
          ]}
          helperText={`Selected value: ${comboboxValue ?? 'none'}`}
        />
      </div>
    </div>
  );
}
