import { PlusIcon } from 'lucide-react';
import { useState } from 'react';
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/shared/ui/combobox';
import { getCustomerLabel, matchesSearch, sortByName } from '../utils/customers';
import { useCustomers } from '../hooks/useCustomers';
import type { Customer } from '../types';

const ADD_NEW = 'add-new';
type Option = Customer | typeof ADD_NEW;

function isSameOption(a: Option, b: Option) {
  if (a === ADD_NEW || b === ADD_NEW) return a === b;
  return a.id === b.id;
}

type CustomerPickerProps = {
  id: string;
  value: Customer | null;
  onChange: (customer: Customer | null) => void;
  onAddNew: (name: string) => void;
};

export function CustomerPicker({
  id,
  value,
  onChange,
  onAddNew,
}: CustomerPickerProps) {
  const customers = useCustomers();
  const [text, setText] = useState('');
  const options: Option[] = [...sortByName(customers), ADD_NEW];
  const newName = value && text === getCustomerLabel(value) ? '' : text.trim();

  function handleChange(option: Option | null) {
    if (option === ADD_NEW) onAddNew(newName);
    else onChange(option);
  }

  return (
    <Combobox<Option>
      items={options}
      value={value}
      isItemEqualToValue={isSameOption}
      onValueChange={handleChange}
      onInputValueChange={setText}
      itemToStringLabel={(option) =>
        option === ADD_NEW ? '' : getCustomerLabel(option)
      }
      filter={(option, search) =>
        option === ADD_NEW || matchesSearch(option, search)
      }
      autoHighlight
    >
      <ComboboxInput
        id={id}
        className="w-full"
        placeholder="Choose a customer"
      />
      <ComboboxContent>
        <ComboboxList>
          {(option: Option) =>
            option === ADD_NEW ? (
              <ComboboxItem key={ADD_NEW} value={ADD_NEW}>
                <PlusIcon aria-hidden="true" />
                {newName ? `Add "${newName}" as a new customer` : 'Add new customer'}
              </ComboboxItem>
            ) : (
              <ComboboxItem key={option.id} value={option}>
                <span className="truncate">{option.name}</span>
                <span className="truncate text-muted-foreground">
                  {option.company}
                </span>
              </ComboboxItem>
            )
          }
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
