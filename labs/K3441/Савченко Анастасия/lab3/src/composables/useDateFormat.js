const useDateFormat = () => {
  const formatDate = (value) => new Date(value).toLocaleDateString('ru-RU')

  const getToday = () => new Date().toLocaleDateString('sv-SE')

  return { formatDate, getToday }
}

export default useDateFormat
