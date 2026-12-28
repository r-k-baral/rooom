const Loader = () => (
  <div role="status" className="flex-center min-h-[60vh] w-full">
    <span className="plate loader-o flex-center">
      <span className="size-[calc(100%-26px)] rounded-full bg-night" />
    </span>
    <span className="sr-only">Loading...</span>
  </div>
);

export default Loader;
