import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Bodyguard> (This character may enter play exerted. An opposing character who challenges one of your characters must choose one with Bodyguard if able.) \Rehire\ When you play this character, you may return a character card from your discard to your hand.

export default class SulleyTheNewBoss extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '24_ATV',
            internalName: 'sulley_the new boss',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Rehire] When you play this character, you may return a character card from your discard to your hand.',
            optional: true,
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
