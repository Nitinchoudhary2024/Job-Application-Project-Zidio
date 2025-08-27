const SearchInput = ({ value, onChange, placeholder }) => {
  return (
    <div className="mb-4 flex justify-center">
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="p-2 border rounded w-full max-w-md"
      />
    </div>
  );
};

export default SearchInput;
