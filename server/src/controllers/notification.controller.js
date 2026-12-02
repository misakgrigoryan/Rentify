import prisma from "../lib/prisma.js";

// Logged-in: counts for the navbar bell.
// Pending requests count only if they arrived after the owner last opened the Requests tab.
export const getSummary = async (req, res, next) => {
  try {
    const me = req.user.id;
    const user = await prisma.user.findUnique({ where: { id: me }, select: { requestsSeenAt: true } });
    const seenAt = user?.requestsSeenAt;

    const [unreadMessages, pendingRequests] = await Promise.all([
      prisma.chatMessage.count({ where: { receiverId: me, readAt: null } }),
      prisma.booking.count({
        where: {
          status: "PENDING",
          listing: { ownerId: me },
          ...(seenAt ? { createdAt: { gt: seenAt } } : {}),
        },
      }),
    ]);
    res.json({ unreadMessages, pendingRequests });
  } catch (err) {
    next(err);
  }
};

// Logged-in: the owner opened the Requests tab, so earlier requests are no longer "new"
export const markRequestsSeen = async (req, res, next) => {
  try {
    await prisma.user.update({ where: { id: req.user.id }, data: { requestsSeenAt: new Date() } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};
