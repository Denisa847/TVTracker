import { jest, describe, test, expect, beforeEach } from '@jest/globals'

const sortMock = jest.fn()
const limitMock = jest.fn()
const errorMock = jest.spyOn(console, 'error').mockImplementation(() => {})

jest.unstable_mockModule('../models/ChatMessage.js', () => ({
  default: {
    find: jest.fn(() => ({
      sort: sortMock,
    })),
  },
}))

const ChatMessage = (await import('../models/ChatMessage.js')).default
const { getChatMessages } = await import('../controllers/chatController.js')

function mockRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  }
}


  beforeEach(() => {
  jest.clearAllMocks()

  ChatMessage.find.mockReturnValue({
    sort: sortMock,
  })

  sortMock.mockReturnValue({
    limit: limitMock,
  })
})


describe('chatController unit tests', () => {
  test('getChatMessages returns messages sorted by createdAt', async () => {
    const fakeMessages = [
      { username: 'User 1', message: 'Hello' },
      { username: 'User 2', message: 'Hi' },
    ]

    limitMock.mockResolvedValue(fakeMessages)

    const req = {}
    const res = mockRes()

    await getChatMessages(req, res)

    expect(ChatMessage.find).toHaveBeenCalled()
    expect(sortMock).toHaveBeenCalledWith({ createdAt: 1 })
    expect(limitMock).toHaveBeenCalledWith(50)

    expect(res.json).toHaveBeenCalledWith(fakeMessages)
  })

  test('getChatMessages returns 500 when database fails', async () => {
    limitMock.mockRejectedValue(new Error('Mongo failed'))

    const req = {}
    const res = mockRes()

    await getChatMessages(req, res)

    expect(errorMock).toHaveBeenCalledWith(
      'Failed to load chat messages:',
      'Mongo failed'
    )

    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      message: 'Failed to load chat messages',
    })
  })
})