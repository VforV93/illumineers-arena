import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: PRETTY GREAT, HUH? Whenever you play a Floodborn character, if you used Shift to play them, you may remove up to 2 damage from chosen character.

export default class HoneyLemonChemistryWhiz extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '169_ARI',
            internalName: 'honey lemon_chemistry whiz',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[PRETTY GREAT, HUH?] Whenever you play a Floodborn character, if you used Shift to play them, you may remove up to 2 damage from chosen character.',
            optional: true,
            when: {
                onShiftDeclared: (event, context) =>
                    event.context.player === context.source.owner &&
                    event.shiftingCharacter.hasSomeSubtype(Subtype.Floodborn)
            },
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong((context) => ({
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                amountToDistribute: 2,
                maxPerTarget: 2,
                maxTargets: 1,
                canChooseNoTargets: true,
                canDistributeLess: true,
                isRemoving: true
            }))
        });
    }
}
