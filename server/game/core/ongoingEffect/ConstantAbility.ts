import type { IConstantAbility } from './IConstantAbility';
import type { IConstantAbilityProps, IOngoingEffectGenerator } from '../../Interfaces';
import type { AbilityContext } from '../ability/AbilityContext';
import type { Card } from '../card/Card';
import type { CardTypeFilter, RelativePlayerFilter, ZoneFilter } from '../Constants';
import { Duration, WildcardZoneName } from '../Constants';
import type Game from '../Game';
import { GameObjectBase, type IGameObjectBaseState } from '../GameObjectBase';
import { registerState } from '../state/class-decorators';
import type { OngoingEffect } from './OngoingEffect';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface IConstantAbilityClassState extends IGameObjectBaseState {}

// Implementing class: ConstantAbility (IConstantAbility kept as the public type contract).
// Fields are stored as own enumerable properties (not getters) so rest-spread destructuring
// in `OngoingEffectSource.addEffectToEngine` (`{ ongoingEffect, ...rest } = ability`) captures
// `condition`, `matchTarget`, etc. — getters live on the prototype and are skipped by spread.
@registerState({ copyMode: 'shallow', autoInitialize: false })
export class ConstantAbility extends GameObjectBase<IConstantAbilityClassState> implements IConstantAbility {
    public title!: string;
    public sourceZoneFilter!: ZoneFilter | ZoneFilter[];
    public condition?: (context: AbilityContext) => boolean;
    public matchTarget?: (card: Card, context?: AbilityContext) => boolean;
    public targetController?: RelativePlayerFilter;
    public targetZoneFilter?: ZoneFilter;
    public targetCardTypeFilter?: CardTypeFilter | CardTypeFilter[];
    public cardName?: string;
    public ongoingEffect!: IOngoingEffectGenerator | IOngoingEffectGenerator[];
    public createCopies?: boolean;
    public abilityIdentifier?: string;
    public duration: Duration;

    // TODO(Phase D): migrate to @stateRefArray once snapshot machinery exposes OngoingEffect instances as GOs.
    public registeredEffects: OngoingEffect<any>[] = [];

    public constructor(game: Game, card: Card, properties: IConstantAbilityProps) {
        super(game);
        // Strip `uuid` — GameObjectBase owns it via @statePrimitiveSetOnce and would assert if reassigned.
        const { uuid: _ignoredUuid, ...rest } = properties;
        Object.assign(this, rest);
        this.duration = Duration.Persistent;
        this.sourceZoneFilter = properties.sourceZoneFilter ?? WildcardZoneName.AnyPlay;
    }
}
