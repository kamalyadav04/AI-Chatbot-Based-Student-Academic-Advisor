import Interaction from '../../models/Interaction.js';
import Appointment from '../../models/Appointment.js';
import ChatSession from '../../models/ChatSession.js';

export async function getDashboardStats() {
  const [totalChats, totalInteractions, totalBookings, intentAgg, sentimentAgg, recentInteractions] =
    await Promise.all([
      ChatSession.countDocuments(),
      Interaction.countDocuments(),
      Appointment.countDocuments({ status: 'confirmed' }),
      Interaction.aggregate([
        { $group: { _id: '$intent', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Interaction.aggregate([
        { $group: { _id: '$sentiment', count: { $sum: 1 } } },
      ]),
      Interaction.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .select('query intent sentiment createdAt')
        .lean(),
    ]);

  const topQueries = intentAgg.map((i) => ({ intent: i._id, count: i.count }));
  const sentimentBreakdown = sentimentAgg.reduce(
    (acc, s) => ({ ...acc, [s._id]: s.count }),
    { positive: 0, neutral: 0, negative: 0 }
  );

  return {
    totalChats,
    totalInteractions,
    totalBookings,
    topQueries,
    sentimentBreakdown,
    recentInteractions,
  };
}

export async function trackInteraction(data) {
  return Interaction.create(data);
}
