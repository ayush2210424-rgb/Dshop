const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  return (
    <div className="flex justify-center items-center space-x-2 mt-12 mb-8">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-5 py-2.5 glass text-white rounded-lg disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10 transition-all duration-300"
      >
        Previous
      </button>

      {pages.map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={`w-10 h-10 rounded-lg border transition-all duration-300 flex items-center justify-center ${currentPage === page
            ? 'bg-white text-black border-white font-bold shadow-glow scale-110'
            : 'bg-white/5 text-white border-white/10 hover:bg-white/20 backdrop-blur-md'
            }`}
        >
          {page}
        </button>
      ))}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-5 py-2.5 glass text-white rounded-lg disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10 transition-all duration-300"
      >
        Next
      </button>
    </div>
  );
};

export default Pagination;

