import type { ICardDataJson } from '../../../utils/cardData/CardDataInterfaces';
import type { Player } from '../Player';
import { WithStandardAbilitySetup } from './propertyMixins/StandardAbilitySetup';
import { CardType, PlayType, ZoneName } from '../Constants';
import { InPlayCard } from './baseClasses/InPlayCard';
import type { IPlayableCard } from './baseClasses/PlayableCard';
import type { ICharacterCard } from './propertyMixins/CharacterProperties';
import { WithCharacterProperties } from './propertyMixins/CharacterProperties';
import * as Contract from '../utils/Contract';
import type { IPlayCardActionProperties } from '../ability/PlayCardAction';
import { PlayCharacterAction } from '../../actions/PlayCharacterAction';
import type { ICardWithPrintedQuestValueProperty } from './propertyMixins/PrintedQuestValue';
import { PlayShiftCharacterAction } from '../../actions/PlayShiftCharacterAction';
import { PlayShiftCharacterFromOutOfPlayAction } from '../../actions/PlayShiftCharacterFromOutOfPlayAction';
import type { Card } from './Card';
import type { AbilityContext } from '../ability/AbilityContext';
import { subtypeMatches } from '../utils/EnumHelpers';

const CharacterCardParent = WithCharacterProperties(WithStandardAbilitySetup(InPlayCard));

export class CharacterCardInternal extends CharacterCardParent implements ICharacterCard {
    public constructor(owner: Player, cardData: ICardDataJson) {
        super(owner, cardData);

        Contract.assertEqual(this.printedType, CardType.Character);
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        if (properties.playType === PlayType.PlayFromHandShift) {
            // properties.cardSubtype !== null ==> SubtypeFilter.Puppy or Any(Universal shift)
            const _attachTargetCondition = (attachTarget: Card, context: AbilityContext) => (
                properties.cardSubtype
                    ? subtypeMatches(attachTarget.subtypes, properties.cardSubtype)
                    // Check if the target counts as any of the shifting card's known names (for Shift only).
                    // This handles:
                    //   - Standard shift: Jafar can shift onto Jafar.
                    //   - also_known_as_for_shift: Turbo counts as "King Candy" for Shift, so King Candy can shift onto Turbo.
                    //   - also_known_as: Chip 'n' Dale counts as "Chip" and "Dale", so it can shift onto either.
                    : [context.source.title, ...context.source.alsoKnownAs].some((name) => attachTarget.hasNameForShift(name))
            );
            return new PlayShiftCharacterAction(this.game, this, { ...properties, attachTargetCondition: _attachTargetCondition });
        }
        if (properties.playType === PlayType.PlayFromOutOfPlayShift) {
            const _attachTargetCondition = (attachTarget: Card, context: AbilityContext) => (
                properties.cardSubtype
                    ? subtypeMatches(attachTarget.subtypes, properties.cardSubtype)
                    : [context.source.title, ...context.source.alsoKnownAs].some((name) => attachTarget.hasNameForShift(name))
            );
            return new PlayShiftCharacterFromOutOfPlayAction(this.game, this, { ...properties, attachTargetCondition: _attachTargetCondition });
        }
        return new PlayCharacterAction(this.game, this, properties);
    }

    public override isPlayable(): this is IPlayableCard {
        return true;
    }

    public override canBeExerted(): this is IPlayableCard {
        return true;
    }

    public override canBeDried(): this is IPlayableCard {
        return true;
    }

    public override hasQuestValue(): this is ICardWithPrintedQuestValueProperty {
        return true;
    }

    protected override callSetupWithRegistrar() {
        const registrar = (this as unknown as { getAbilityRegistrar: () => unknown }).getAbilityRegistrar();
        (this as unknown as { setupCardAbilities: (registrar: unknown) => void }).setupCardAbilities(registrar);
    }

    protected override initializeForCurrentZone(prevZone?: ZoneName): void {
        super.initializeForCurrentZone(prevZone);

        switch (this.zoneName) {
            case ZoneName.Character:
                this.setActiveAttackEnabled(true);
                this.setDamageEnabled(true);
                this.setExertEnabledInternal(true);
                this.setFreshInkEnabled(true);
                this.setShiftZoneEnabled(true);
                this.setUnderZoneEnabled(true);
                // TODO: this.setParentLocationId(true); ???
                // this.setUpgradesEnabled(true);
                // this.setCaptureZoneEnabled(true);
                break;

            case ZoneName.Inkwell:
                this.setActiveAttackEnabled(false);
                this.setDamageEnabled(false);
                this.setExertEnabledInternal(true);
                this.setFreshInkEnabled(false);
                this.setShiftZoneEnabled(false);
                if (this.isInAnyLocation()) {
                    this.removeFromLocation();
                }
                this.setUnderZoneEnabled(false);
                // this.setUpgradesEnabled(false);
                // this.setCaptureZoneEnabled(false);
                break;

            default:
                this.setActiveAttackEnabled(false);
                this.setDamageEnabled(false);
                this.setExertEnabledInternal(false);
                this.setFreshInkEnabled(false);
                this.setShiftZoneEnabled(false);
                if (this.isInAnyLocation()) {
                    this.removeFromLocation();
                }
                this.setUnderZoneEnabled(false);
                // this.setUpgradesEnabled(false);
                // this.setCaptureZoneEnabled(false);
                break;
        }
    }

    private setExertEnabledInternal(enabledStatus: boolean) {
        (this as unknown as { setExertEnabled: (enabledStatus: boolean) => void }).setExertEnabled(enabledStatus);
    }
}

/** used for derived implementations classes. */
export class CharacterCard extends CharacterCardInternal {
    protected override state: never;
}
