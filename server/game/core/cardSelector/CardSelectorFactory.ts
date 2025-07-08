import type { ISingleCardSelectorProperties } from './SingleCardSelector';
import { SingleCardSelector } from './SingleCardSelector';
import type { IUpToVariableXCardSelectorProperties } from './UpToVariableXCardSelector';
import { UpToVariableXCardSelector } from './UpToVariableXCardSelector';
import { TargetMode } from '../Constants';

import type { AbilityContext } from '../ability/AbilityContext';
import type { BaseCardSelector } from './BaseCardSelector';
import * as Contract from '../utils/Contract';
import type { ICardTargetResolver } from '../../TargetInterfaces';

export function create<TContext extends AbilityContext>(
    properties: ISingleCardSelectorProperties<TContext> |
      IUpToVariableXCardSelectorProperties<TContext> |
      ICardTargetResolver<TContext>
): BaseCardSelector<TContext> {
    if (!properties.mode) {
        properties.mode = TargetMode.Single;
    }

    switch (properties.mode) {
        case TargetMode.AutoSingle:
            return new SingleCardSelector(properties);
        case TargetMode.Single:
            return new SingleCardSelector({ ...properties, mode: TargetMode.Single });
        case TargetMode.UpToVariable:
            return new UpToVariableXCardSelector({ ...properties, mode: TargetMode.UpToVariable });
        default:
            Contract.fail(`Unsupported card selector mode: ${(properties as any).mode}`);
    }
}
