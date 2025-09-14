import React from 'react';
import { deleteAttachment, getAttachmentUrl } from '../services/api';
import type { Attachment } from '../types';

interface AttachmentsListProps {
    attachments: Attachment[];
    taskId: string;
    onRefresh: () => void;
}

const AttachmentsList: React.FC<AttachmentsListProps> = ({ attachments, taskId, onRefresh }) => {
    const handleDelete = async (filename: string) => {
        if (confirm('Delete attachment?')) {
            try {
                await deleteAttachment(taskId, filename);
                onRefresh();
            } catch {
                alert('Failed to delete attachment:');
            }
        }
    };

    const isImage = (name: string) => /\.(jpg|jpeg|png|gif|webp)$/i.test(name);

    return (
        <section style={{ marginTop: '12px' }}>
            <h4>Attachments</h4>
            <div className="attachments">
                {attachments.map((att) => (
                    <div key={att.filename} className="attachment">
                        {isImage(att.originalName) ? (
                            <img src={getAttachmentUrl(att.filename)} alt={att.originalName} className="preview-img" />
                        ) : (
                            <a href={getAttachmentUrl(att.filename)} target="_blank" rel="noopener noreferrer">
                                {att.originalName}
                            </a>
                        )}
                        <button className="danger small" onClick={() => handleDelete(att.filename)}>
                            Delete
                        </button>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default AttachmentsList;