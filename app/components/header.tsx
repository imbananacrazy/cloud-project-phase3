interface Props {
  username: string | undefined;
  signOutClicked: () => void;
}

export default function Header({ username, signOutClicked }: Props) {
  return (
    <div className="w-full h-full p-4 flex bg-blue-500 items-center flex-row justify-between">
      <h1 className="font-semibold text-2xl text-white">
        Nutritional Insights
      </h1>
      <div className="flex flex-row gap-2 items-center">
        <h1 className="font-medium text-xl text-white">{username}</h1>
        <button
          className="w-10 aspect-square rounded-sm flex items-center justify-center text-white bg-red-400 hover:cursor-pointer hover:bg-red-500"
          onClick={signOutClicked}
        >
          <svg
            className="w-6 h-6"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M20 12H8m12 0-4 4m4-4-4-4M9 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h2"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
