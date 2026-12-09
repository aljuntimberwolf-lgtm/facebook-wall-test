import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCamera,
  faImage,
  faMagnifyingGlass,
  faNewspaper,
  faPenToSquare,
  faUser,
  faUserGroup,
  faVideo,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";

config.autoAddCss = false;

interface IconProps {
  className?: string;
}

export function SearchIcon({ className }: IconProps) {
  return <FontAwesomeIcon icon={faMagnifyingGlass} className={className} />;
}

export function CameraIcon({ className }: IconProps) {
  return <FontAwesomeIcon icon={faCamera} className={className} />;
}

export function VideoIcon({ className }: IconProps) {
  return <FontAwesomeIcon icon={faVideo} className={className} />;
}

export function UserIcon({ className }: IconProps) {
  return <FontAwesomeIcon icon={faUser} className={className} />;
}

export function UsersIcon({ className }: IconProps) {
  return <FontAwesomeIcon icon={faUserGroup} className={className} />;
}

export function PhotoIcon({ className }: IconProps) {
  return <FontAwesomeIcon icon={faImage} className={className} />;
}

export function WallIcon({ className }: IconProps) {
  return <FontAwesomeIcon icon={faNewspaper} className={className} />;
}

export function PencilIcon({ className }: IconProps) {
  return <FontAwesomeIcon icon={faPenToSquare} className={className} />;
}

export function XIcon({ className }: IconProps) {
  return <FontAwesomeIcon icon={faXmark} className={className} />;
}
