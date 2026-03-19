import { prisma } from '@wap/shared';

export default async function DashboardHome() {
  const contactsCount = await prisma.contact.count().catch(() => 0);
  const inboundCount = await prisma.inboundMessage.count().catch(() => 0);
  const outboundCount = await prisma.outboundMessage.count().catch(() => 0);

  const recentConversations = await prisma.conversation.findMany({
    orderBy: { updatedAt: 'desc' },
    take: 10,
    include: {
      contact: true,
      messages: { orderBy: { createdAt: 'desc' }, take: 1 }
    }
  }).catch(() => []);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <header className="mb-10">
        <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2">WhatsApp Admin Dashboard</h1>
        <p className="text-gray-400">Manage bots, conversations, and health queues.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow flex flex-col items-center justify-center">
          <span className="text-gray-400 uppercase text-xs font-bold tracking-wider mb-2">Total Contacts</span>
          <span className="text-4xl font-black text-indigo-400">{contactsCount}</span>
        </div>
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow flex flex-col items-center justify-center">
          <span className="text-gray-400 uppercase text-xs font-bold tracking-wider mb-2">Inbound Messages</span>
          <span className="text-4xl font-black text-green-400">{inboundCount}</span>
        </div>
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow flex flex-col items-center justify-center">
          <span className="text-gray-400 uppercase text-xs font-bold tracking-wider mb-2">Outbound Messages</span>
          <span className="text-4xl font-black text-blue-400">{outboundCount}</span>
        </div>
      </div>

      <div className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden shadow">
        <div className="p-6 border-b border-gray-700 font-bold uppercase tracking-wider text-xs text-gray-400 flex justify-between items-center">
          <span>Recent Conversations</span>
        </div>
        <div className="divide-y divide-gray-700">
          {recentConversations.length === 0 && (
             <div className="p-8 text-center text-gray-500">No conversations yet.</div>
          )}
          {recentConversations.map(conv => (
            <div key={conv.id} className="p-6 flex items-center justify-between hover:bg-gray-700 transition">
              <div>
                <div className="font-semibold text-white mb-1">{conv.contact.name || conv.contact.phoneNumber}</div>
                <div className="text-sm text-gray-400 truncate w-96">
                  {conv.messages[0] ? (conv.messages[0].content as any)?.text?.body : 'No messages'}
                </div>
              </div>
              <div className="flex gap-4 items-center">
                <span className={`px-2 py-1 text-xs font-bold border rounded ${conv.status === 'HUMAN_ACTIVE' ? 'bg-orange-900 border-orange-500 text-orange-200' : 'bg-green-900 border-green-500 text-green-200'}`}>
                  {conv.status.replace('_', ' ')}
                </span>
                <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 transition rounded text-sm font-semibold text-white">
                  View
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
