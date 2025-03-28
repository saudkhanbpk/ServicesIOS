import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';

type DropdownProps = {
  label: string; // Label for the dropdown
  items: { label: string; value: string | number }[]; // DropDown items
  value: string | number | null; // Selected value
  onChangeValue: (value: string | number | null) => void; // Callback for value change
  placeholder?: string; // Placeholder text
  containerStyle?: object; // Custom styles for the dropdown container
  dropDownStyle?: object; // Custom styles for the dropdown list
  labelStyle?: object; // Custom styles for the label
};

const DropDown: React.FC<DropdownProps> = ({
  label,
  items,
  value,
  onChangeValue,
  placeholder = 'Select an option',
  containerStyle = {},
  dropDownStyle = {},
  labelStyle = {},
}) => {
  const [open, setOpen] = React.useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      {/* Label */}
      {label && <Text style={[styles.label, labelStyle]}>{label}</Text>}

      <DropDownPicker
        open={open}
        value={value}
        items={items}
        setOpen={setOpen}
        setValue={(callback) => {
          // Set value using the current value
          setOpen(false); // Close the dropdown after selection
          const result = typeof callback === 'function' ? callback(value) : callback; // Check if callback is a function
          onChangeValue(result); // Call onChangeValue with the result
        }}
        placeholder={placeholder}
        containerStyle={{ marginTop: 5 }}
        dropDownContainerStyle={[styles.dropdownContainer, dropDownStyle]}
        style={styles.dropdown}
        textStyle={styles.text}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    color: 'black',
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 5,
  },
  dropdownContainer: {
    backgroundColor: 'white',
    borderColor: 'gray',
    borderRadius: 5,
  },
  dropdown: {
    borderColor: '#c3c3c3',
    borderRadius: 5,
    backgroundColor: 'transparent',
  },
  text: {
    fontSize: 16,
    color: 'black',
  },
});

export default DropDown;