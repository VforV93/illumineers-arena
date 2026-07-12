import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Inkflow\ Whenever one of your Floodborn characters is banished, you may put the top card of your deck into your inkwell facedown and exerted.

export default class MaidMarianCreatedByTheVine extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '158_ATV',
            internalName: 'maid marian_created by the vine',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Inkflow] Whenever one of your Floodborn characters is banished, you may put the top card of your deck into your inkwell facedown and exerted.',
            optional: true,
            when: {
                onCardBanished: (event, context) => event.card.isCharacter() && event.card.hasSomeSubtype(Subtype.Floodborn) && event.card.controller === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({ target: context.player.getTopCardOfDeck() })),
        });
    }
}
