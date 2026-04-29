import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SQUEAK Whenever you play a Floodborn character, if you used Shift to play them, each opponent chooses and discards a card.
// flavor_text: There's a lot of nuance to squirrel. —Kronk

export default class BuckySquirrelSqueakTutor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '73_ROF',
            internalName: 'bucky_squirrel squeak tutor',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SQUEAK] Whenever you play a Floodborn character, if you used Shift to play them, each opponent chooses and discards a card.',
            when: {
                onShiftDeclared: (event, context) =>
                    event.context.player === context.source.controller &&
                    event.shiftingCharacter.hasSomeSubtype(Subtype.Floodborn),
            },
            immediateEffect: AbilityHelper.immediateEffects.selectCard((context) => ({
                controller: RelativePlayer.Opponent,
                choosingPlayer: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Hand,
                immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
            })),
        });
    }
}
