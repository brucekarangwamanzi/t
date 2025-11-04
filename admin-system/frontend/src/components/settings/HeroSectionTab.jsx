import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Image, Video, Upload, Trash2, Edit } from "lucide-react";
import { useSettings } from "../../contexts/SettingsContext";
import { useAuth } from "../../contexts/AuthContext";
import { hasPermission } from "../../utils/auth";

const HeroTypeSelector = ({ value, onChange, disabled }) => {
  const types = [
    { id: "image_slides", name: "Image Slideshow", icon: Image },
    { id: "hero_video", name: "Hero Video", icon: Video },
  ];

  return (
    <div className="grid grid-cols-2 gap-4">
      {types.map((type) => {
        const Icon = type.icon;
        return (
          <button
            key={type.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(type.id)}
            className={`p-4 border-2 rounded-lg transition-all ${
              value === type.id
                ? "border-primary-500 bg-primary-50"
                : "border-gray-200 hover:border-gray-300"
            } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            <Icon
              className={`h-6 w-6 mx-auto mb-2 ${
                value === type.id ? "text-primary-600" : "text-gray-400"
              }`}
            />
            <p
              className={`text-sm font-medium ${
                value === type.id ? "text-primary-900" : "text-gray-700"
              }`}
            >
              {type.name}
            </p>
          </button>
        );
      })}
    </div>
  );
};

const ImageSlideEditor = ({ slide, onUpdate, onDelete, disabled }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(slide);

  const handleSave = () => {
    onUpdate(formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData(slide);
    setIsEditing(false);
  };

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <div className="aspect-video bg-gray-100 relative">
        <img
          src={slide.url}
          alt={slide.alt || "Hero slide"}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
          <div className="flex space-x-2">
            <button
              onClick={() => setIsEditing(true)}
              disabled={disabled}
              className="p-2 bg-white rounded-full text-gray-700 hover:text-primary-600"
            >
              <Edit className="h-4 w-4" />
            </button>
            <button
              onClick={() => onDelete(slide)}
              disabled={disabled}
              className="p-2 bg-white rounded-full text-gray-700 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {isEditing ? (
        <div className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title
            </label>
            <input
              type="text"
              value={formData.title || ""}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="input"
              placeholder="Enter slide title"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subtitle
            </label>
            <input
              type="text"
              value={formData.subtitle || ""}
              onChange={(e) =>
                setFormData({ ...formData, subtitle: e.target.value })
              }
              className="input"
              placeholder="Enter slide subtitle"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                CTA Text
              </label>
              <input
                type="text"
                value={formData.ctaText || ""}
                onChange={(e) =>
                  setFormData({ ...formData, ctaText: e.target.value })
                }
                className="input"
                placeholder="Button text"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                CTA Link
              </label>
              <input
                type="url"
                value={formData.ctaLink || ""}
                onChange={(e) =>
                  setFormData({ ...formData, ctaLink: e.target.value })
                }
                className="input"
                placeholder="https://..."
              />
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <button onClick={handleCancel} className="btn-secondary btn-sm">
              Cancel
            </button>
            <button onClick={handleSave} className="btn-primary btn-sm">
              Save
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4">
          <h4 className="font-medium text-gray-900">
            {slide.title || "Untitled"}
          </h4>
          <p className="text-sm text-gray-600">
            {slide.subtitle || "No subtitle"}
          </p>
          {slide.ctaText && (
            <p className="text-xs text-primary-600 mt-1">
              CTA: {slide.ctaText}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default function HeroSectionTab() {
  const {
    settings,
    updateSettings,
    uploadHeroImages,
    uploadHeroVideo,
    deleteMedia,
    uploadProgress,
  } = useSettings();
  const { user } = useAuth();
  const canEdit = hasPermission(user, "manage_media");

  const heroSection = settings?.heroSection || {
    type: "image_slides",
    imageSlides: [],
  };

  const onImageDrop = useCallback(
    (acceptedFiles) => {
      if (!canEdit) return;

      const metadata = acceptedFiles.map((_, index) => ({
        alt: `Hero image ${index + 1}`,
        title: "",
        subtitle: "",
        ctaText: "",
        ctaLink: "",
        order: (heroSection.imageSlides?.length || 0) + index,
      }));

      uploadHeroImages(acceptedFiles, metadata);
    },
    [canEdit, uploadHeroImages, heroSection.imageSlides]
  );

  const onVideoDrop = useCallback(
    (acceptedFiles) => {
      if (!canEdit || acceptedFiles.length === 0) return;

      const metadata = {
        title: "",
        subtitle: "",
        ctaText: "",
        ctaLink: "",
      };

      uploadHeroVideo(acceptedFiles[0], metadata);
    },
    [canEdit, uploadHeroVideo]
  );

  const imageDropzone = useDropzone({
    onDrop: onImageDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".webp"],
    },
    maxFiles: 5,
    disabled: !canEdit,
  });

  const videoDropzone = useDropzone({
    onDrop: onVideoDrop,
    accept: {
      "video/*": [".mp4", ".webm", ".ogg"],
    },
    maxFiles: 1,
    disabled: !canEdit,
  });

  const handleTypeChange = (type) => {
    if (!canEdit) return;
    updateSettings({
      heroSection: { ...heroSection, type },
    });
  };

  const handleSlideUpdate = (updatedSlide) => {
    if (!canEdit) return;
    const updatedSlides = heroSection.imageSlides.map((slide) =>
      slide.url === updatedSlide.url ? updatedSlide : slide
    );
    updateSettings({
      heroSection: { ...heroSection, imageSlides: updatedSlides },
    });
  };

  const handleSlideDelete = (slideToDelete) => {
    if (!canEdit) return;
    deleteMedia({
      type: "hero_image",
      url: slideToDelete.url,
    });
  };

  const handleVideoDelete = () => {
    if (!canEdit) return;
    deleteMedia({
      type: "hero_video",
      url: heroSection.heroVideo?.url,
    });
  };

  return (
    <div className="relative space-y-6 animate-fade-in">
      {/* Component-specific background enhancement */}
      <div className="absolute inset-0 pointer-events-none -z-10">
        <div className="absolute top-0 left-0 w-48 h-48 bg-gradient-to-br from-blue-300/10 to-transparent rounded-full blur-2xl animate-float"></div>
        <div
          className="absolute bottom-0 right-0 w-56 h-56 bg-gradient-to-tl from-purple-300/10 to-transparent rounded-full blur-2xl animate-float"
          style={{ animationDelay: "3s" }}
        ></div>
      </div>
      <div className="card-gradient animate-fade-in-up">
        <div className="card-header">
          <h3 className="card-title flex items-center space-x-2">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg">
              <Image className="h-5 w-5 text-white" />
            </div>
            <span>Hero Section Type</span>
          </h3>
          <p className="card-description">
            Choose how you want to display your hero section
          </p>
        </div>
        <div className="card-content">
          <HeroTypeSelector
            value={heroSection.type}
            onChange={handleTypeChange}
            disabled={!canEdit}
          />
        </div>
      </div>

      {heroSection.type === "image_slides" && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Image Slideshow</h3>
            <p className="card-description">
              Upload and manage hero images for your slideshow
            </p>
          </div>
          <div className="card-content space-y-6">
            {/* Upload Area */}
            <div
              {...imageDropzone.getRootProps()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${
                imageDropzone.isDragActive
                  ? "border-blue-400 bg-gradient-to-br from-blue-50 to-indigo-50 scale-105"
                  : "border-gray-300 hover:border-blue-400 hover:bg-gradient-to-br hover:from-gray-50 hover:to-blue-50"
              } ${
                !canEdit
                  ? "opacity-50 cursor-not-allowed"
                  : "cursor-pointer hover:shadow-lg"
              }`}
            >
              <input {...imageDropzone.getInputProps()} />
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">
                {imageDropzone.isDragActive
                  ? "Drop images here"
                  : "Upload Hero Images"}
              </p>
              <p className="text-sm text-gray-600">
                Drag & drop images here, or click to select files
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Supports: JPEG, PNG, WebP (Max 5 files, 10MB each)
              </p>
            </div>

            {/* Upload Progress */}
            {uploadProgress.heroImages > 0 &&
              uploadProgress.heroImages < 100 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-blue-900">
                      Uploading images...
                    </span>
                    <span className="text-sm text-blue-700">
                      {uploadProgress.heroImages}%
                    </span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress.heroImages}%` }}
                    />
                  </div>
                </div>
              )}

            {/* Image Grid */}
            {heroSection.imageSlides && heroSection.imageSlides.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {heroSection.imageSlides.map((slide, index) => (
                  <ImageSlideEditor
                    key={slide.url}
                    slide={slide}
                    onUpdate={handleSlideUpdate}
                    onDelete={handleSlideDelete}
                    disabled={!canEdit}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {heroSection.type === "hero_video" && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Hero Video</h3>
            <p className="card-description">
              Upload a video for your hero section
            </p>
          </div>
          <div className="card-content space-y-6">
            {!heroSection.heroVideo?.url ? (
              <div
                {...videoDropzone.getRootProps()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${
                  videoDropzone.isDragActive
                    ? "border-purple-400 bg-gradient-to-br from-purple-50 to-pink-50 scale-105"
                    : "border-gray-300 hover:border-purple-400 hover:bg-gradient-to-br hover:from-gray-50 hover:to-purple-50"
                } ${
                  !canEdit
                    ? "opacity-50 cursor-not-allowed"
                    : "cursor-pointer hover:shadow-lg"
                }`}
              >
                <input {...videoDropzone.getInputProps()} />
                <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">
                  {videoDropzone.isDragActive
                    ? "Drop video here"
                    : "Upload Hero Video"}
                </p>
                <p className="text-sm text-gray-600">
                  Drag & drop a video here, or click to select
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Supports: MP4, WebM, OGG (Max 50MB)
                </p>
              </div>
            ) : (
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="aspect-video bg-gray-100">
                  <video
                    src={heroSection.heroVideo.url}
                    controls
                    className="w-full h-full"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {heroSection.heroVideo.title || "Hero Video"}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {heroSection.heroVideo.subtitle || "No subtitle"}
                      </p>
                    </div>
                    {canEdit && (
                      <button
                        onClick={handleVideoDelete}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Upload Progress */}
            {uploadProgress.heroVideo > 0 && uploadProgress.heroVideo < 100 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-blue-900">
                    Uploading video...
                  </span>
                  <span className="text-sm text-blue-700">
                    {uploadProgress.heroVideo}%
                  </span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress.heroVideo}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {!canEdit && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-800">
            You don't have permission to manage media files. Contact your
            administrator for access.
          </p>
        </div>
      )}
    </div>
  );
}
