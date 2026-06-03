export interface FeedbackMessage {
  type: 'success' | 'error'
  title?: string
  message: string
}

export const useFeedbackMessage = (key = 'app-feedback-message') => {
  const flashMessage = useState<FeedbackMessage | null>(key, () => null)

  const setFlashMessage = (message: FeedbackMessage) => {
    flashMessage.value = message
  }

  const clearFlashMessage = () => {
    flashMessage.value = null
  }

  const consumeFlashMessage = () => {
    const message = flashMessage.value
    flashMessage.value = null
    return message
  }

  return {
    flashMessage,
    setFlashMessage,
    clearFlashMessage,
    consumeFlashMessage,
  }
}
