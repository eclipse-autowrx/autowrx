// Copyright (c) 2025 Eclipse Foundation.
//
// This program and the accompanying materials are made available under the
// terms of the MIT License which is available at
// https://opensource.org/licenses/MIT.
//
// SPDX-License-Identifier: MIT

import {
  ImageAreaEditor,
  ImageAreaPreview,
} from '@/components/organisms/image-area'
import { AxiosError } from 'axios'
import { Button } from '@/components/atoms/button'
import { useEffect, useRef, useState } from 'react'
import { TbEdit } from 'react-icons/tb'
import { Spinner } from '@/components/atoms/spinner'
import usePermissionHook from '@/hooks/usePermissionHook'
import { useNavigate } from 'react-router-dom'
import { PERMISSIONS } from '@/data/permission'
import useCurrentModel from '@/hooks/useCurrentModel'
import {
  getExtendedApi,
  updateExtendedApi,
  createExtendedApi,
} from '@/services/extendedApis.service'
import { ExtendedApi, ExtendedApiCreate, Skeleton } from '@/types/api.type'
import { uploadFileService } from '@/services/upload.service'

const MASTER_ITEM = 'master'

const DaApiArchitecture = ({ apiName: apiName }: { apiName: string }) => {
  const [skeleton, setSkeleton] = useState<any>({})
  const [extendedApi, setExtendedApi] = useState<ExtendedApi>()
  const [activeSkeleton, setActiveSkeleton] = useState<any>(null)
  const [isFetching, setIsFetching] = useState<boolean>(false)
  const { data: model } = useCurrentModel()
  const [isAuthorized] = usePermissionHook([PERMISSIONS.WRITE_MODEL, model?.id])
  const [isEditMode, setIsEditMode] = useState<boolean>(false)
  const [pendingSkeletonUpdate, setPendingSkeletonUpdate] = useState<any>(null)
  const navigate = useNavigate()
  // Model whose root Vehicle skeleton was already checked in this mount
  const rootCheckedModelRef = useRef<string | null>(null)

  // Fetch api skeleton when changing API
  useEffect(() => {
    if (!model) return
    setActiveSkeleton(null)
    setSkeleton({})
    setIsEditMode(false)
    const loadSkeleton = async () => {
      // Create the root Vehicle skeleton before reading any skeleton: every
      // API falls back to its parent's skeleton, and running both at once made
      // the first visit of a new model fail with "Parent skeleton not found".
      if (
        model.model_home_image_file &&
        rootCheckedModelRef.current !== model.id
      ) {
        rootCheckedModelRef.current = model.id
        await ensureRootVehicleApiExist(
          model.id,
          model.model_home_image_file,
          model.main_api,
        )
      }
      await fetchAPISkeleton(model.id, apiName, model.main_api)
    }
    loadSkeleton().catch((err) => {
      console.warn('Could not load the API architecture:', err)
    })
  }, [model, apiName])

  // Set active skeleton when changing skeleton
  useEffect(() => {
    if (skeleton) {
      setActiveSkeleton(skeleton)
    }
  }, [skeleton])

  if (!model)
    return (
      <div className="flex items-center justify-center h-[200px]">
        <Spinner className="mr-2" />
        <span className="text-sm font-medium text-muted-foreground">
          Loading API architecture
        </span>
      </div>
    )

  const handleNavigate = (url: string) => {
    if (!model) return
    if (url.toLowerCase().startsWith('http')) {
      window.open(url, '_blank')
    } else {
      if (url.includes('/')) {
        navigate(url)
      } else {
        navigate(`/model/${model.id}/api/covesa/${url}`)
      }
    }
  }

  const createNodeWithImage = async (imageFileUrl?: string) => {
    const tmpSkele: Skeleton = { nodes: [] } // Create a new skeleton object
    const id = new Date().getTime()
    tmpSkele.nodes.push({
      id: id,
      name: 'Node 1',
      type: 'node',
      parent_id: MASTER_ITEM,
      content: {
        bgImage: '',
        shapes: [],
      },
      bgImage: imageFileUrl
        ? imageFileUrl
        : 'https://placehold.co/1024x576?text=Empty+Architecture',
    })
    setSkeleton(tmpSkele)
    return tmpSkele
  }

  const ensureRootVehicleApiExist = async (
    modelID: string,
    modelHomeImageFile: string,
    mainApi: string,
  ) => {
    try {
      const vehicleRes = await getExtendedApi(mainApi, modelID)
      if (vehicleRes && vehicleRes.skeleton && vehicleRes.skeleton !== '{}') {
        return
      }
    } catch (err) {
      const vehicleError = err as AxiosError
      if (vehicleError.response?.status !== 404) return
    }
    const vehicleSkeleton = await createNodeWithImage(modelHomeImageFile)
    const vehiclePayload: ExtendedApiCreate = {
      apiName: mainApi,
      model: modelID,
      skeleton: JSON.stringify(vehicleSkeleton),
    }
    try {
      await createExtendedApi(vehiclePayload)
    } catch {
      // A viewer without write access cannot create it, and another tab may
      // have created it first; the skeleton fetch below handles both.
    }
  }

  // Fetch the API skeleton from the database
  const fetchAPISkeleton = async (
    modelID: string,
    apiName: string,
    mainApi: string,
  ) => {
    if (!modelID || !apiName) return
    setIsFetching(true)

    let res

    try {
      // Fetch the current selected API skeleton
      res = await getExtendedApi(apiName, modelID)
      if (res && res.skeleton && res.skeleton !== '{}') {
        setExtendedApi(res)
        const parsedSkeleton: Skeleton = JSON.parse(res.skeleton)
        // If the skeleton is found but empty, fetch the parent API skeleton
        if (!parsedSkeleton.nodes || parsedSkeleton.nodes.length === 0) {
          //
          // Get the bgImage from the parent API
          const parentSkeletonObject = await resolveParentSkeleton(
            apiName,
            modelID,
            mainApi,
          )
          // const tmpSkele = await createNodeWithImage(
          //   parentSkeletonObject.nodes[0].bgImage,
          // )
          setSkeleton(parentSkeletonObject)
        } else {
          // If the skeleton is found and not empty, set the skeleton
          //
          setSkeleton(parsedSkeleton)
        }
      } else {
        throw new Error('Skeleton not found or empty')
      }
    } catch (err) {
      // The selected API skeleton is not found, create a new one
      const error = err as AxiosError
      if (error.response && error.response.status === 404) {
        //
        // Get the bgImage from the parent API
        const parentSkeletonObject = await resolveParentSkeleton(
          apiName,
          modelID,
          mainApi,
        )
        // const tmpSkele = await createNodeWithImage(
        //   parentSkeletonObject.nodes[0].bgImage,
        // )
        //
        const createPayload: ExtendedApiCreate = {
          apiName: apiName,
          model: modelID,
          skeleton: JSON.stringify(parentSkeletonObject),
        }
        setSkeleton(parentSkeletonObject)
        try {
          const res = await createExtendedApi(createPayload)
          //
          // The ImageArea lib will trigger onSaveRequested to save the skeleton so no need to set it here
          setExtendedApi(res)
        } catch {
          // Viewers without write access only see the inherited skeleton
        }
      } else {
        const parentSkeletonObject = await resolveParentSkeleton(
          apiName,
          modelID,
          mainApi,
        )
        // const tmpSkele = await createNodeWithImage(
        //   parentSkeletonObject.nodes[0].bgImage,
        // )
        if (res && res.skeleton === '{}') {
          updateExtendedApi(
            {
              skeleton: JSON.stringify(parentSkeletonObject),
            },
            res.id,
          )
          setExtendedApi({
            ...res,
            skeleton: JSON.stringify(parentSkeletonObject),
          })
          setSkeleton(parentSkeletonObject)
        }
      }
    } finally {
      setIsFetching(false)
    }
  }

  // Fetch the skeleton of the parent API if the current API's skeleton is not found
  const fetchParentAPISkeleton = async (
    apiName: string,
    modelID: string,
    mainApi: string,
  ): Promise<any> => {
    if (!apiName || apiName === mainApi) return null

    const parentApiName = apiName.substring(0, apiName.lastIndexOf('.'))

    try {
      const res = await getExtendedApi(parentApiName, modelID)
      if (res && res.skeleton) {
        return JSON.parse(res.skeleton)
      }
    } catch (error) {
      // 404 only means this parent has no skeleton; keep walking up
      if ((error as AxiosError).response?.status !== 404) {
        console.error(`Error fetching parent API ${parentApiName}:`, error)
      }
    }

    return fetchParentAPISkeleton(parentApiName, modelID, mainApi) // Recursive call to fetch the next parent if the current one is not found
  }

  // The nearest parent skeleton with nodes, or a single node showing the model
  // image (placeholder when the model has none) when no parent has one
  const resolveParentSkeleton = async (
    apiName: string,
    modelID: string,
    mainApi: string,
  ): Promise<Skeleton> => {
    const parentSkeleton = await fetchParentAPISkeleton(
      apiName,
      modelID,
      mainApi,
    )
    if (parentSkeleton?.nodes?.length > 0) return parentSkeleton
    return createNodeWithImage(model?.model_home_image_file)
  }

  const handleUploadImage = async (file: File) => {
    try {
      const { url } = await uploadFileService(file)
      if (!url) return
      const tmpSkele =
        typeof skeleton === 'string' ? JSON.parse(skeleton) : skeleton
      if (!tmpSkele.nodes) tmpSkele.nodes = []
      const nodes = tmpSkele.nodes
      const node = nodes[0]
      if (node) {
        node.bgImage = url
        setSkeleton(tmpSkele)
        await saveAPISkeleton(tmpSkele)
      }
    } catch (err) {
      console.error('Error uploading architecture image:', err)
    }
  }

  const saveAPISkeleton = async (skele: any) => {
    try {
      if (!extendedApi) return
      const createPayload: Partial<ExtendedApiCreate> = {
        skeleton: JSON.stringify(skele),
      }
      await updateExtendedApi(createPayload, extendedApi.id)
      await fetchAPISkeleton(model.id, apiName, model.main_api)
    } catch (error) {
      console.error('Error saving extended API:', error)
    }
  }

  const onSaveRequested = async (data: any) => {
    if (!data) return
    const tmpSkele = JSON.parse(JSON.stringify(skeleton)) || { nodes: [] }
    const nodes = tmpSkele.nodes
    const node = nodes[0]

    node.shapes = data.shapes
    node.bgImage = data.bgImage
    node.bgColor = data.bgColor
    await saveAPISkeleton(tmpSkele)
    setSkeleton(tmpSkele)
    setPendingSkeletonUpdate(null)
    setIsEditMode(false)
  }

  return (
    <div className={`flex flex-col w-full h-full items-center`}>
      <div className={`flex flex-col w-full h-full items-center`}>
        {isFetching ? (
          <div className="flex w-full items-center justify-center py-2">
            <Spinner className="mr-2" />
            <div className="ml-2 text-muted-foreground min-h-[400px]"></div>
          </div>
        ) : (
          <div
            className={`flex w-full justify-end py-1 mr-8 ${isAuthorized ? 'visible' : 'hidden'}`}
          >
            {!isEditMode ? (
              <Button
                variant="default"
                size="sm"
                onClick={() => {
                  setPendingSkeletonUpdate(null)
                  setIsEditMode(true)
                }}
              >
                <TbEdit className="size-4 mr-0.5" />
                Edit
              </Button>
            ) : (
              <div className="flex items-center space-x-2 mr-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-16"
                  onClick={() => {
                    setPendingSkeletonUpdate(null)
                    setIsEditMode(false)
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  className="w-16"
                  disabled={!pendingSkeletonUpdate}
                  onClick={() => {
                    onSaveRequested(pendingSkeletonUpdate)
                  }}
                >
                  Save
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {!isFetching &&
        activeSkeleton &&
        activeSkeleton.nodes &&
        activeSkeleton.nodes.length > 0 && (
          <div className="flex w-full h-auto">
            {isEditMode ? (
              <>
                <ImageAreaEditor
                  shapes={activeSkeleton?.nodes[0]?.shapes}
                  bgImage={activeSkeleton?.nodes[0]?.bgImage}
                  bgColor={activeSkeleton?.nodes[0]?.bgColor}
                  onSave={onSaveRequested}
                  onChange={setPendingSkeletonUpdate}
                  handleUploadImage={handleUploadImage}
                />
              </>
            ) : (
              <>
                {/* <img src={activeSkeleton?.nodes[0]?.bgImage} alt="API Architecture" /> */}
                <ImageAreaPreview
                  shapes={activeSkeleton?.nodes[0]?.shapes}
                  bgImage={activeSkeleton?.nodes[0]?.bgImage}
                  bgColor={activeSkeleton?.nodes[0]?.bgColor}
                  navigate={handleNavigate}
                />
              </>
            )}
          </div>
        )}
    </div>
  )
}

export default DaApiArchitecture
