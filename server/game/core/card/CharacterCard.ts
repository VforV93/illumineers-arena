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
import type { IPlayCharacterActionProperties } from '../../actions/PlayCharacterAction';
import type { ICardWithPrintedQuestValueProperty } from './propertyMixins/PrintedQuestValue';
import { PlayShiftCharacterAction } from '../../actions/PlayShiftCharacterAction';
import { PlayShiftCharacterFromOutOfPlayAction } from '../../actions/PlayShiftCharacterFromOutOfPlayAction';
import type { Card } from './Card';
import type { AbilityContext } from '../ability/AbilityContext';
import { subtypeMatches } from '../utils/EnumHelpers';
import { registerStateBase } from '../state/class-decorators';

const CharacterCardParent = WithCharacterProperties(WithStandardAbilitySetup(InPlayCard));

@registerStateBase()
export class CharacterCardInternal extends CharacterCardParent implements ICharacterCard {
    public constructor(owner: Player, cardData: ICardDataJson) {
        super(owner, cardData);

        Contract.assertEqual(this.printedType, CardType.Character);
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        if (properties.playType === PlayType.PlayFromHandShift || properties.playType === PlayType.PlayFromOutOfPlayShift) {
            // properties.cardSubtype !== null ==> SubtypeFilter.Puppy or Any(Universal shift)
            // Check if the target counts as any of the shifting card's known names (for Shift only).
            // This handles:
            //   - Standard shift: Jafar can shift onto Jafar.
            //   - also_known_as_for_shift: Turbo counts as "King Candy" for Shift, so King Candy can shift onto Turbo.
            //   - also_known_as: Chip 'n' Dale counts as "Chip" and "Dale", so it can shift onto either.
            const attachTargetCondition = (attachTarget: Card, context: AbilityContext) => (
                properties.cardSubtype
                    ? subtypeMatches(attachTarget.subtypes, properties.cardSubtype)
                    : [context.source.title, ...context.source.alsoKnownAs].some((name) => attachTarget.hasNameForShift(name))
            );
            if (properties.playType === PlayType.PlayFromHandShift) {
                return new PlayShiftCharacterAction(this.game, this, { ...properties, attachTargetCondition });
            }
            return new PlayShiftCharacterFromOutOfPlayAction(this.game, this, { ...properties, attachTargetCondition });
        }
        const mergedProps: IPlayCharacterActionProperties = {
            ...properties,
            ...(this._entersExertedFromPlayAction ? { entersExerted: true } : {}),
            ...(this._entersDamageAmountFromPlayAction != null ? { entersDamageAmount: this._entersDamageAmountFromPlayAction } : {}),
        };
        return new PlayCharacterAction(this.game, this, mergedProps);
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

    protected _entersExertedFromPlayAction?: boolean;
    protected _entersDamageAmountFromPlayAction?: number;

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

    /**
     * Call from setupCardAbilities to declare that this character always enters play exerted.
     * Sets the flag on the play action and registers the printed-text ability in one call.
     * @param abilityName - The bracketed ability name shown in the card panel, e.g. '[SHHHHH]'
     */
    protected configureEntersExerted(abilityName: string): void {
        this._entersExertedFromPlayAction = true;
        this.addPrintedTextAbility({ name: abilityName, text: 'This character enters play exerted.' });
    }

    /**
     * Call from setupCardAbilities to declare that this character enters play with N damage.
     * Sets the flag on the play action and registers the printed-text ability in one call.
     * @param abilityName - The bracketed ability name shown in the card panel, e.g. '[BATTLE WOUND]'
     * @param amount - Number of damage counters placed on entry
     */
    protected configureEntersWithDamage(abilityName: string, amount: number): void {
        this._entersDamageAmountFromPlayAction = amount;
        this.addPrintedTextAbility({ name: abilityName, text: `This character enters play with ${amount} damage.` });
    }
}

/** used for derived implementations classes. */
@registerStateBase()
export class CharacterCard extends CharacterCardInternal {
    protected override state: never;
}
