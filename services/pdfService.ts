
import { Transaction, Member } from "../types";

/**
 * Bu servis dijital onay metinlerini ve WhatsApp paylaşım akışını yönetir.
 * Yusuf Enes Koçak - İdari ve Mali İşler Başkanı imzasıyla optimize edilmiştir.
 */

export const shareReceiptViaWhatsApp = (tx: Transaction, member?: Member) => {
  const dateStr = new Date(tx.date).toLocaleDateString('tr-TR');
  const amountStr = tx.amount.toLocaleString('tr-TR');
  const name = member ? member.name : (tx.donorName || "Sayın Bağışçımız");

  // KESİN ŞABLON: Metin ile imza arasında görseldeki gibi net boşluklar bırakılmıştır.
  const message = `Sayın ${name}, ${dateStr} tarihli ${amountStr} TL tutarındaki aidat ödemeniz İdari ve Mali İşler Başkanlığımız tarafından kayıt altına alınmıştır.\n\n\nYusuf Enes Koçak\nİdari ve Mali İşler Başkanı\nAnahtar Parti Başakşehir İlçe Başkanlığı`;

  const phone = member ? member.phone : tx.memberId;
  if (phone && phone !== 'DIS_BAGIS') {
    const cleanPhone = phone.replace(/\D/g, '');
    const waUrl = `https://wa.me/90${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
  } else {
    alert("Onay Metni Hazır:\n\n" + message);
  }
};
