import { CharacterCard } from '../../../core/card/CharacterCard';


export default class HerculesHeroInTraining extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '182_ROF',
            internalName: 'hercules_hero in training',
        };
    }
}
