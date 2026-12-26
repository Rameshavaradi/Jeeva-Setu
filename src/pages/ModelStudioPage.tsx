import { AlertCircle, CheckCircle2, Split, Upload } from 'lucide-react';
import React, { useState } from 'react';
import {
  DatasetFile,
  DatasetLabel,
  ModelApprovalStatus,
  ModelRecord,
} from '../types';
import { SplitReport } from '../utils/safetyLogic';

interface ModelStudioPageProps {
  datasetFiles: DatasetFile[];
  models: ModelRecord[];
  onAddFiles: (files: DatasetFile[]) => void;
  onUpdateLabel: (fileId: string, label: DatasetLabel) => void;
  onRunSplit: () => SplitReport;
  onSetModelApproval: (modelId: string, status: ModelApprovalStatus, adminName: string) => void;
  actorName: string;
}

export function ModelStudioPage({
  datasetFiles,
  models,
  onAddFiles,
  onUpdateLabel,
  onRunSplit,
  onSetModelApproval,
  actorName,
}: ModelStudioPageProps) {
  const [splitReport, setSplitReport] = useState<SplitReport | null>(null);
  const [trainingNotice, setTrainingNotice] = useState('');
  const [modelType, setModelType] = useState<'yolo' | 'r3d'>('r3d');
  const [epochs, setEpochs] = useState(5);
  const [batchSize, setBatchSize] = useState(4);
  const [lr, setLr] = useState('0.0005');

  const validCount = datasetFiles.filter((f) => f.validationState === 'Valid').length;
  const duplicateCount = datasetFiles.filter((f) => f.validationState === 'Duplicate').length;
  const unlabelledCount = datasetFiles.filter(
    (f) => f.label === DatasetLabel.UNLABELLED
  ).length;
  const labelledCount = datasetFiles.length - unlabelledCount;

  const handleUploadFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length === 0) return;

    const batchId = `upload_${Date.now().toString().slice(-4)}`;
    const parsed: DatasetFile[] = selected.map((file, idx) => ({
      id: `ds-${Date.now()}-${idx}`,
      name: file.name,
      mediaType: file.type.startsWith('video') ? 'video' : 'image',
      sizeBytes: file.size,
      sourceRecordingId: batchId,
      label: DatasetLabel.UNLABELLED,
      annotationCount: 0,
      validationState: 'Valid',
      uploadedAt: new Date().toISOString(),
    }));
    onAddFiles(parsed);
    e.target.value = '';
  };

  const handleGenerateSplit = () => {
    const report = onRunSplit();
    setSplitReport(report);
  };

  const handleStartTrainingClick = (e: React.FormEvent) => {
    e.preventDefault();
    setTrainingNotice(
      `Training job configuration saved (${
        modelType === 'yolo' ? 'Ultralytics YOLOv8n' : 'Torchvision R3D-18'
      }, ${epochs} epochs, batch ${batchSize}, lr ${lr}, CPU-safe). No fake progress or accuracy is shown: real supervised training requires the Python PyTorch backend worker connected to your labelled dataset.`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            Custom Dataset &amp; AI Model Studio
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Validate uploads, annotate unlabelled images/videos, prevent recording leakage across splits, and govern model approval.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg cursor-pointer shrink-0">
          <Upload className="w-4 h-4" />
          Add Images / Videos
          <input
            type="file"
            multiple
            accept="image/*,video/*"
            onChange={handleUploadFiles}
            className="sr-only"
          />
        </label>
      </div>

      {/* Dataset Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Files', value: datasetFiles.length, note: `${validCount} valid format` },
          { label: 'Labelled Files', value: labelledCount, note: 'Eligible for split' },
          { label: 'Unlabelled Files', value: unlabelledCount, note: 'Requires annotation first' },
          { label: 'Duplicates Flagged', value: duplicateCount, note: 'Checked by name + bytes' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-1"
          >
            <div className="text-xs text-slate-500">{stat.label}</div>
            <div className="text-2xl font-bold font-mono text-navy-900 tabular-nums">
              {stat.value}
            </div>
            <div className="text-xs text-slate-500">{stat.note}</div>
          </div>
        ))}
      </section>

      {/* Dataset Annotation & Split */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-navy-900">
              Dataset Annotation &amp; Split Preparation
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Raw unlabelled media cannot directly train a supervised model. Assign labels here or export to CVAT / Label Studio.
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerateSplit}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg cursor-pointer"
          >
            <Split className="w-3.5 h-3.5" />
            Generate Leakage-Free Split
          </button>
        </div>

        {splitReport && (
          <div className="mx-6 mt-4 p-3.5 rounded-lg bg-teal-50 border border-teal-200 flex items-center gap-2.5 text-xs text-teal-950">
            <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
            <span className="font-mono tabular-nums">
              Split complete: train={splitReport.trainCount} · val={splitReport.valCount} · test={splitReport.testCount} · skipped_unlabelled={splitReport.skippedUnlabelled} · recording_leakage={splitReport.groupLeakageCount}
            </span>
          </div>
        )}

        <div className="overflow-x-auto mt-2">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-6 font-medium">File</th>
                <th className="py-2.5 px-4 font-medium">Source Group</th>
                <th className="py-2.5 px-4 font-medium">Validation</th>
                <th className="py-2.5 px-4 font-medium">Event Label</th>
                <th className="py-2.5 px-6 font-medium">Split</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {datasetFiles.map((file) => (
                <tr key={file.id} className="hover:bg-slate-50">
                  <td className="py-3 px-6">
                    <div className="font-medium text-navy-900">{file.name}</div>
                    <div className="text-slate-500 font-mono">
                      {file.mediaType} · {(file.sizeBytes / 1024 / 1024).toFixed(2)} MB
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-600">
                    {file.sourceRecordingId}
                  </td>
                  <td
                    className={`py-3 px-4 font-semibold ${
                      file.validationState === 'Valid'
                        ? 'text-teal-700'
                        : 'text-emergency-700'
                    }`}
                  >
                    {file.validationState}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      aria-label={`Label for ${file.name}`}
                      value={file.label}
                      onChange={(e) =>
                        onUpdateLabel(file.id, e.target.value as DatasetLabel)
                      }
                      className="px-2.5 py-1 text-xs border border-slate-300 rounded-md bg-white"
                    >
                      {Object.values(DatasetLabel).map((lbl) => (
                        <option key={lbl} value={lbl}>
                          {lbl}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-6 font-mono text-slate-700">
                    {file.split ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* CPU-Friendly Training Configuration + Model Registry */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleStartTrainingClick}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div>
            <h2 className="text-base font-bold text-navy-900">
              Training Pipeline Config (CPU-Friendly Defaults)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tuned for Intel i5 / 16 GB RAM without dedicated GPU. Optional cloud GPU target can be attached in backend config.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setModelType('yolo')}
              className={`py-2 px-3 text-xs font-semibold rounded-lg border cursor-pointer ${
                modelType === 'yolo'
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              Vehicle Detection (YOLO)
            </button>
            <button
              type="button"
              onClick={() => setModelType('r3d')}
              className={`py-2 px-3 text-xs font-semibold rounded-lg border cursor-pointer ${
                modelType === 'r3d'
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              Event Classifier (R3D-18)
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="text-xs text-slate-600 space-y-1">
              <span>Epochs</span>
              <input
                type="number"
                min={1}
                max={100}
                value={epochs}
                onChange={(e) => setEpochs(Number(e.target.value))}
                className="w-full px-3 py-1.5 font-mono text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="text-xs text-slate-600 space-y-1">
              <span>Batch Size</span>
              <input
                type="number"
                min={1}
                max={64}
                value={batchSize}
                onChange={(e) => setBatchSize(Number(e.target.value))}
                className="w-full px-3 py-1.5 font-mono text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="text-xs text-slate-600 space-y-1">
              <span>Learning Rate</span>
              <input
                type="text"
                value={lr}
                onChange={(e) => setLr(e.target.value)}
                className="w-full px-3 py-1.5 font-mono text-sm border border-slate-300 rounded-lg"
              />
            </label>
          </div>

          {trainingNotice && (
            <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-950">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>{trainingNotice}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg cursor-pointer"
          >
            Queue Training Blueprint
          </button>
        </form>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-bold text-navy-900">
              Model Versions &amp; Evaluation Status
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {models.map((m) => (
              <div key={m.id} className="p-5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-navy-900">{m.name}</div>
                    <div className="text-xs text-slate-500">
                      {m.status} · <span className="font-mono">{m.version}</span>
                    </div>
                  </div>
                  {!m.isPretrainedDemo && (
                    <button
                      type="button"
                      onClick={() =>
                        onSetModelApproval(m.id, ModelApprovalStatus.APPROVED, actorName)
                      }
                      className="px-2.5 py-1 text-xs font-semibold text-teal-700 border border-teal-200 hover:bg-teal-50 rounded cursor-pointer"
                    >
                      Approve
                    </button>
                  )}
                </div>
                <div className="text-xs font-mono text-slate-600">
                  Precision: {m.precision ?? 'Not trained yet'} · Recall:{' '}
                  {m.recall ?? '—'} · F1: {m.f1Score ?? '—'}
                </div>
                <p className="text-xs text-slate-500">{m.notes}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
