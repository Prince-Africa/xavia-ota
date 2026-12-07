import {
  Button,
  FormControl,
  FormLabel,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Stack,
  Text,
} from '@chakra-ui/react';
import { useRouter } from 'next/router';
import { FormEvent, useEffect, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import Dropdown, { DropdownOption } from './Dropdown';
import { DEFAULT_PROJECT, Project, projectUrl } from '../lib/projects';
import { useProject } from './useProject';

export default function ProjectSelector() {
  const router = useRouter();
  const selected = useProject();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadError, setLoadError] = useState('');
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [editedSlug, setEditedSlug] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/projects', { signal: controller.signal });
        if (response.status === 401) throw new Error('Sign in again to manage projects.');
        if (!response.ok) throw new Error('Projects could not be loaded.');
        const data = await response.json();
        if (!controller.signal.aborted) setProjects(data.projects);
      } catch (err) {
        if (!controller.signal.aborted) setLoadError((err as Error).message);
      }
    }
    load();
    return () => controller.abort();
  }, []);

  const options: DropdownOption[] = projects.map((p) => ({ value: p.slug, label: p.name }));
  if (!projects.some((p) => p.slug === selected))
    options.unshift({
      value: selected,
      label: selected === DEFAULT_PROJECT ? 'Item7 Mobile' : selected,
    });

  function openCreate() {
    setName('');
    setSlug('');
    setEditedSlug(false);
    setError('');
    setOpen(true);
  }

  async function create(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, slug }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      const project: Project = await response.json();
      setProjects((items) => [...items, project]);
      setOpen(false);
      await router.push(projectUrl('/releases', project.slug));
    } catch (err) {
      setError((err as Error).message || 'Project could not be saved.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <FormControl w={{ base: '100%', md: 'auto' }}>
      <FormLabel fontSize="xs" color="muted" mb={1}>
        Project
      </FormLabel>
      <Dropdown
        aria-label="Project"
        value={selected}
        options={options}
        onChange={(slug) => {
          const page = router.pathname === '/dashboard' ? '/dashboard' : '/releases';
          router.push(projectUrl(page, slug));
        }}
        actions={
          projects.length > 0 ? [{ label: 'New project…', icon: FiPlus, onSelect: openCreate }] : []
        }
      />
      {loadError && (
        <Text role="alert" fontSize="xs" color="warning.text">
          {loadError}
        </Text>
      )}
      <Modal
        isOpen={open}
        onClose={() => {
          if (!saving) setOpen(false);
        }}
        isCentered>
        <ModalOverlay />
        <ModalContent bg="panel" mx={4}>
          <ModalHeader>New project</ModalHeader>
          <ModalCloseButton isDisabled={saving} />
          <ModalBody pb={6}>
            <Stack as="form" spacing={4} onSubmit={create}>
              <FormControl isRequired>
                <FormLabel>Project name</FormLabel>
                <Input
                  maxLength={100}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!editedSlug)
                      setSlug(
                        e.target.value
                          .trim()
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/^-|-$/g, '')
                          .slice(0, 48)
                          .replace(/-$/, '')
                      );
                  }}
                />
              </FormControl>
              <FormControl isRequired>
                <FormLabel>Project slug</FormLabel>
                <Input
                  maxLength={48}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  value={slug}
                  onChange={(e) => {
                    setEditedSlug(true);
                    setSlug(e.target.value);
                  }}
                />
              </FormControl>
              {error && (
                <Text role="alert" color="warning.text">
                  {error}
                </Text>
              )}
              <Button type="submit" colorScheme="primary" isLoading={saving}>
                Create project
              </Button>
            </Stack>
          </ModalBody>
        </ModalContent>
      </Modal>
    </FormControl>
  );
}
