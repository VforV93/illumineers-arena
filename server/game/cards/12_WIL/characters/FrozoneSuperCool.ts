import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Rush> (This character can challenge the turn they're played.) \Just Chill\ When you play this character, if you have another Super character in play, you may exert chosen opposing character.

export default class FrozoneSuperCool extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '59_WIL',
            internalName: 'frozone_super cool',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Just Chill] When you play this character, if you have another Super character in play, you may exert chosen opposing character.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayCharacters({ condition: (c) => c !== context.source && c.hasSomeSubtype(Subtype.Super) }).length > 0,
                onTrue: AbilityHelper.immediateEffects.optional({ title: 'Exert chosen opposing character?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.selectCard({
                        canChooseNoCards: true,
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        controller: RelativePlayer.Opponent,
                        immediateEffect: AbilityHelper.immediateEffects.exert(),
                    }) }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
