const Notification = require('../models/Notification');

async function GetNotifications(req, res) {
  try {
    // console.log('Current User:', res.CurrUser._id);

    const Notifications = await Notification.find({
      Recipient: res.CurrUser._id
    }).sort({ CreationDate: -1 });

    // commenting these out to avoid console spam
    // console.log('Total Notifications:', await Notification.countDocuments());
    // console.log('User Notifications:', Notifications.length);

    res.status(200).json(Notifications);
  }
  catch (Err) {
    console.error('GetNotifications Error:', Err);
    res.status(500).json({
      Message: 'Failed to retrieve notifications'
    });
  }
}

async function MarkAsRead(req, res) {
  try {
    await Notification.updateMany(
      { Recipient: res.CurrUser._id, IsRead: false },
      { $set: { IsRead: true } }
    );

    res.status(200).json({
      Message: 'Notifications marked as read'
    });
  }
  catch (Err) {
    console.error('MarkAsRead Error:', Err);
    res.status(500).json({
      Message: 'Failed to update notifications'
    });
  }
}

module.exports = { GetNotifications, MarkAsRead };
