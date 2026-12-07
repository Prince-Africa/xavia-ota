import {
  Box,
  Button,
  Flex,
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  MenuList,
  Text,
} from '@chakra-ui/react';
import { IconType } from 'react-icons';
import { FiCheck, FiChevronDown } from 'react-icons/fi';

export type DropdownOption = {
  value: string;
  label: string;
  /** Secondary text shown in mono on the right, e.g. a slug or version. */
  hint?: string;
};

export type DropdownAction = {
  label: string;
  icon?: IconType;
  onSelect: () => void;
};

type DropdownProps = {
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  /** Called when an option is hovered or focused, e.g. to start loading what it leads to. */
  onHighlight?: (value: string) => void;
  /** Extra commands listed under the options, after a divider. */
  actions?: DropdownAction[];
  placeholder?: string;
  'aria-label'?: string;
  w?: string | Record<string, string>;
};

export default function Dropdown({
  value,
  options,
  onChange,
  onHighlight,
  actions = [],
  placeholder = 'Select…',
  'aria-label': ariaLabel,
  w = '100%',
}: DropdownProps) {
  const selected = options.find((o) => o.value === value);

  return (
    <Menu matchWidth gutter={6} autoSelect={false}>
      {({ isOpen }) => (
        <>
          <MenuButton
            as={Button}
            aria-label={ariaLabel}
            w={w}
            h="36px"
            px={3}
            bg="field"
            border="1px solid"
            borderColor={isOpen ? 'primary.500' : 'line'}
            boxShadow={isOpen ? '0 0 0 1px #C81E2C' : 'none'}
            borderRadius="8px"
            fontWeight={500}
            fontSize="sm"
            textAlign="left"
            _hover={{ borderColor: isOpen ? 'primary.500' : '#3A3A3D' }}
            _active={{ bg: 'field' }}
            rightIcon={
              <Box
                as={FiChevronDown}
                color="muted"
                transition="transform .15s ease"
                transform={isOpen ? 'rotate(180deg)' : undefined}
              />
            }>
            <Text as="span" noOfLines={1} color={selected ? 'white' : 'muted'}>
              {selected?.label ?? placeholder}
            </Text>
          </MenuButton>
          <MenuList>
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <MenuItem
                  key={option.value}
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => {
                    if (!isSelected) onChange(option.value);
                  }}
                  onPointerEnter={() => onHighlight?.(option.value)}
                  onFocus={() => onHighlight?.(option.value)}>
                  <Flex align="center" gap={2} w="100%" minW={0}>
                    <Box w="14px" flexShrink={0} color="white">
                      {isSelected && <FiCheck size={14} />}
                    </Box>
                    <Text as="span" flex={1} noOfLines={1} color={isSelected ? 'white' : 'inherit'}>
                      {option.label}
                    </Text>
                    {option.hint && (
                      <Text as="span" fontFamily="mono" fontSize="xs" color="muted" noOfLines={1}>
                        {option.hint}
                      </Text>
                    )}
                  </Flex>
                </MenuItem>
              );
            })}
            {actions.length > 0 && options.length > 0 && <MenuDivider />}
            {actions.map((action) => (
              <MenuItem key={action.label} onClick={action.onSelect} color="muted">
                <Flex align="center" gap={2}>
                  <Box w="14px" flexShrink={0}>
                    {action.icon && <action.icon size={14} />}
                  </Box>
                  {action.label}
                </Flex>
              </MenuItem>
            ))}
          </MenuList>
        </>
      )}
    </Menu>
  );
}
