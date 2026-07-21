import { useState } from "react";

export function useAppUIState() {
  const [activeTab, setActiveTab] = useState<
    "chat" | "map" | "lore" | "story" | "profile"
  >("chat");
  const [zoomImageUrl, setZoomImageUrl] = useState<string | null>(null);
  const [gossipNotification, setGossipNotification] = useState<string | null>(null);
  const [showChatSwitcherModal, setShowChatSwitcherModal] = useState(false);
  const [showThoughtsModal, setShowThoughtsModal] = useState(false);
  const [showCharInfoModal, setShowCharInfoModal] = useState(false);
  const [charIdToDelete, setCharIdToDelete] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Group chat responder selection state
  const [groupResponders, setGroupResponders] = useState<Record<string, string>>({});

  return {
    activeTab,
    setActiveTab,
    zoomImageUrl,
    setZoomImageUrl,
    gossipNotification,
    setGossipNotification,
    showChatSwitcherModal,
    setShowChatSwitcherModal,
    showThoughtsModal,
    setShowThoughtsModal,
    showCharInfoModal,
    setShowCharInfoModal,
    charIdToDelete,
    setCharIdToDelete,
    showResetConfirm,
    setShowResetConfirm,
    groupResponders,
    setGroupResponders,
  };
}
