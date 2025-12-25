
export const generateId = () => Math.random().toString(36).substring(2, 9);

export const shuffleArray = <T,>(array: T[]): T[] => {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
};

export const getWinnerMessage = (name: string): string => {
  const messages = [
    `CHÚC MỪNG ${name} ĐÃ BAY ACC`,
    `CHIA BUỒN CÙNG ${name}`,
    `SPAM DIE ${name}`
  ];
  return messages[Math.floor(Math.random() * messages.length)];
};
